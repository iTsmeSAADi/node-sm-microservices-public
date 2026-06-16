require("dotenv").config();

const express = require("express");
const Redis = require("ioredis");
const helmet = require("helmet");
const { RateLimiterRedis } = require("rate-limiter-flexible");
const useCors = require("../config/cors");
const logger = require("./utils/logger");
const errorHandler = require("./middlewares/errorHandler");
const { consumeEvent, connectToRabbitMQ } = require("./utils/rabbitmq");
const searchRoutes = require("./routes/search-routes");
const { postSearchHandler, deleteSearchHandler } = require("./events/search-handler");
const connectToDB = require("./database/db");

const app = express();

connectToDB(process.env.MONGO_URI)
app.use(helmet());
app.use(useCors());
app.use(express.json());

const redisClient = new Redis(process.env.REDIS_URL);

const rateLimitIp = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "middleware",
  points: 10,
  duration: 1,
});

app.use((req, res, next) => {
  try {
    rateLimitIp.consume(req.ip);
    next();
  } catch (error) {
    logger.error(`Too many requests from IP: ${ip}, Error: ${error}`);
    res.status(429).json({
      success: false,
      message: `too many requests`,
    });
  }
});

app.use((req, res, next) => {
    logger.info(`MU: Received ${req.method} request to ${req.url}`)
    logger.info(`RB: Received payload ${req.body}`)
    next()
})

app.use(
  "/api/search",
  (req, res, next) => {
    req.redisClient = redisClient;
    next();
  },
  searchRoutes
);



app.use(errorHandler);

const port = process.env.PORT || 3004;

const startServer = async () => {
  try {
    await connectToRabbitMQ();
    await consumeEvent("post.created", postSearchHandler);
    await consumeEvent("post.deleted", deleteSearchHandler);
    app.listen(port, () => {
      logger.info(`server running on port: ${port}`);
    });
  } catch (error) {
    logger.error(`Failed to start server ${error}`);
    throw error;
  }
};

startServer();

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled Rejection at promise: ${promise}, reason: ${reason}`);
});
