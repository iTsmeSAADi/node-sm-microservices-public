require("dotenv").config();
const express = require("express");
const logger = require("./utils/logger");
const connectToDB = require("./database/db");
const useCors = require("./config/cors");
const errorHandler = require("./middlewares/errorHandler");
const Redis = require("ioredis");
const { RateLimiterRedis } = require("rate-limiter-flexible");
const postRoutes = require("./routes/post-routes");
const helmet = require("helmet");
const {connectToRabbitMQ} = require("./utils/rabbitmq");
const app = express();

connectToDB(process.env.MONGO_URI);

const redisClient = new Redis(process.env.REDIS_URL);
const rateLimiterIp = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "middleware",
  points: 10,
  duration: 1,
});
app.use(helmet());
app.use(useCors());
app.use(express.json());

app.use((req, res, next) => {
  try {
    rateLimiterIp.consume(req.ip);
    next();
  } catch (error) {
    logger.error(`Rate limit exceeded for IP: ${req.ip}`, error.stack);
    res.status(429).json({
      success: false,
      message: `too many requests`,
    });
  }
});

app.use((req, res, next) => {
  logger.info(`MU: Incoming ${req.method} request from ${req.url}`);
  logger.info(`RB: Incoming payload ${req.body}`);
  next();
});

app.use(
  "/api/posts",
  (req, res, next) => {
    req.redisClient = redisClient;
    next();
  },
  postRoutes,
);


// health check by docker
app.get('/health', (req, res) => res.send('OK'))


app.use(errorHandler);

async function startServer() {
  try {
    await connectToRabbitMQ();
    const port = process.env.PORT || 3002;
    app.listen(port, () => {
      logger.info(`Listening to server on port ${port}`);
    });
  } catch (error) {
    logger.error(`Failed to start service ${error}`);
    process.exit(1);
  }
}

startServer();

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled rejection at promise: ${promise}, reason: ${reason}`);
});
