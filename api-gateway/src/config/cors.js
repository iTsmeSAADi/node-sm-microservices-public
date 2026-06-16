const cors = require("cors");

const useCors = () => {
  return cors({
    origin: (origin, cb) => {
      const allowedOrigins = ["http://localhost:3000", "https://mydomain.com"];
      if (!origin || allowedOrigins.includes(origin)) {
        cb(null, true);
      } else {
        logger.error("Request origin not allowed by CORS");
        cb(new Error("Origin not allowed"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "Accept-Version"],
    exposedHeaders: ["X-Total-Count", "X-RateLimit-Remaining"],
    optionsSuccessStatus: 200,
    preflightContinue: false,
    maxAge: 600
  });
};

module.exports = useCors;
