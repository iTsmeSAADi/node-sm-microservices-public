require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const mediaRoutes = require("./routes/media-routes");
const errorHandler = require("./middlewares/errorHandler");
const useCors = require("./config/cors");
const connectToDB = require("../database/db");
const Redis = require("ioredis");
const { RateLimiterRedis } = require("rate-limiter-flexible");
const logger = require("./utils/logger");
const { connectToRabbitMQ, consumeEvent } = require("./utils/rabbitmq");
const handlePostDeleted = require("./events/rabbitmqEventHandler");

const app = express();

connectToDB(process.env.MONGO_URI);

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
  logger.info(`MU: Received ${req.method} request to ${req.url}`);
  logger.info(`RB: Payload: ${req.body}`);
  next();
});

app.use(async (req, res, next) => {
  try {
    await rateLimitIp.consume();
    next();
  } catch (error) {
    logger.warn(`Too many requests from this ip: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: `too many requests`,
    });
  }
});

app.use(
  "/api/media",
  (req, res, next) => {
    req.redisClient = redisClient;
    next();
  },
  mediaRoutes,
);

// health check by docker 
app.get('/health', (req, res) => res.send('OK'))


app.use(errorHandler);

const port = process.env.PORT || 3003;

async function startServer() {
  try {
    await connectToRabbitMQ();
    await consumeEvent('post.deleted', handlePostDeleted)
    app.listen(port, () => {
      logger.info(`Media service running on PORT: ${port}`);
    });
  } catch (error) {
    logger.error(`Failed to start the media server ${error}`)
    process.exit(1)
  }
}

startServer()

process.on("unhandledRejection", (reason, promise) => {
  logger.error(`Unhandled rejection from ${promise}, reason: ${reason}`);
});
