require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const connectToDB = require("./database/db");
const useCors = require("./config/cors");
const logger = require("./utils/logger");
const Redis = require("ioredis");
const { RateLimiterRedis } = require("rate-limiter-flexible");
const { rateLimit } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const authRoutes = require("./routes/identity-service");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

// connect to mongodb
connectToDB(process.env.MONGO_URI);

// create redis client for rate limiter flexible - RateLimiterRedis
const redisClient = new Redis(process.env.REDIS_URL);

// middlewares
// 1. add protection headers
app.use(helmet());
// 2. use custom cors middleware
// app.use(useCors());
// 3. use express.json() middleware for parsing incoming request bodies
app.use(express.json());
// 4. use request logger middleware
app.use((req, res, next) => {
  logger.info(`Incoming ${req.method} request from ${req.url}`);
  logger.info(`Incoming received request body: ${req.body}`);
  next();
});

// DDOS protection via limiting the request rates
const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient, // passing redis store as a client store
  keyPrefix: "middleware", // passing a distinguished key prefix
  points: 10, // max number of requests
  duration: 1, // in 1 second
});

// Sensitive routes rate limiting
const sensitiveRoutesRateLimiting = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  legacyHeaders: false,
  standardHeaders: true,
  handler: (req, res) => {
    logger.warn(`Sensitive endpoint rate limit exceeded to ip: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: "too many requests",
    });
  },
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
  }),
});

// create middleware for rate limiter flexible
app.use((req, res, next) => {
  try {
    rateLimiter.consume(req.ip);
    next();
  } catch (error) {
    logger.warn(`Rate limit exceeded for ip: ${ip}`, error);
    res.status(429).json({
      success: false,
      message: "too many requests",
    });
  }
});

// health check by docker
app.get('/health', (req, res) => res.send('OK'))

// create a middleware for express rate limit - apply on register or any other sensitive endpoints
app.use("/api/auth/register", sensitiveRoutesRateLimiting);

// create a routing middleware to other auth routes
app.use("/api/auth", authRoutes);

// apply error handler middleware here
app.use(errorHandler);

const PORT = process.env.PORT || 3001;

// run the server
app.listen(PORT, (error) => {
  if (error) logger.error("Error while listening to the server", error);
  logger.info(`Listening to the server on port: ${PORT}`);
});


process.on('unhandledRejection', (reason, promise) => {
    logger.error(`Unhandled rejection at: ${promise}, reason: ${reason}`)
})