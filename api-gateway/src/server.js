require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const useCors = require("./config/cors");
const { rateLimit } = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const logger = require("./utils/logger");
const Redis = require("ioredis");
const proxy = require("express-http-proxy");
const errorHandler = require("./middlewares/errorHandler");
const validateToken = require("./middlewares/authenticateUser");

const app = express();
const redisClient = new Redis(process.env.REDIS_URL);
const rateLimitRoute = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  legacyHeaders: false,
  standardHeaders: true,
  handler: (req, res, next) => {
    logger.warn(`Rate limit exceeded for ip: ${req.ip}`);
    res.status(429).json({
      success: false,
      message: `rate limit exceeded`,
    });
  },
  store: new RedisStore({
    sendCommand: (...args) => redisClient.call(...args),
  }),
});

app.use(helmet());
app.use(useCors());
app.use(express.json());

// health check by docker
app.get("/health", (req, res) => res.send("OK"));

app.use(rateLimitRoute);

app.use((req, res, next) => {
  logger.info(`MU: Incoming ${req.method} request from ${req.url}`);
  logger.info(`RB: Incoming request body: ${req.body}`);
  next();
});

const proxyOptions = {
  proxyReqPathResolver: (req) => {
    return req.originalUrl.replace(/^\/v1/, "/api");
  },
  proxyErrorHandler: (err, req, res) => {
    logger.error(`Proxy error: ${err.message}`);
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || "internal server error",
    });
  },
};

app.use(
  "/v1/auth",
  proxy(process.env.IDENTITY_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers["content-type"] = "application/json";
      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info(
        `Response received from identity-service: ${proxyRes.statusMessage}`,
      );
      return proxyResData;
    },
  }),
);

app.use(
  "/v1/posts",
  validateToken,
  proxy(process.env.POST_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers["content-type"] = "application/json";
      proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info(
        `Response received from post-service: ${proxyRes.statusMessage}`,
      );
      return proxyResData;
    },
  }),
);

app.use(
  "/v1/media",
  validateToken,
  proxy(process.env.MEDIA_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      if (
        !proxyReqOpts.headers["content-type"].startsWith("multipart/form-data")
      ) {
        proxyReqOpts.headers["content-type"] = "application/json";
      }
      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info(
        `Response received from media-service: ${proxyRes.statusMessage}`,
      );
      return proxyResData;
    },
  }),
);

app.use(
  "/v1/search",
  validateToken,
  proxy(process.env.SEARCH_SERVICE_URL, {
    ...proxyOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      if (
        !proxyReqOpts.headers["content-type"].startsWith("multipart/form-data")
      ) {
        proxyReqOpts.headers["content-type"] = "application/json";
      }
      return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
      logger.info(
        `Response received from media-service: ${proxyRes.statusMessage}`,
      );
      return proxyResData;
    },
  }),
);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

app.listen(PORT, (error) => {
  if (error) logger.error("Error while listening to the server", error);
  logger.info(`API gateway running on on port: ${PORT}`);
  logger.info(
    `Identity service running on: ${process.env.IDENTITY_SERVICE_URL}`,
  );

  logger.info(`Post service running on: ${process.env.POST_SERVICE_URL}`);

  logger.info(`Media service running on: ${process.env.MEDIA_SERVICE_URL}`);

  logger.info(`Search service running on: ${process.env.SEARCH_SERVICE_URL}`);

  logger.info(`Redis server running on: ${process.env.REDIS_URL}`);
});
