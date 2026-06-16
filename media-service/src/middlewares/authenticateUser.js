const logger = require("../utils/logger");

const authenticateUser = (req, res, next) => {
  try {
    const userId = req.headers["x-user-id"];
    if (!userId) {
      logger.warn(`User id not specified in the headers`);
      return res.status(401).json({
        success: false,
        message: `Must provide user id in the headers`,
      });
    }

    req.user = {userId};
    next();
  } catch (error) {
    logger.error(`An error occured while authenticating the user`, error.stack);
    res.status(500).json({
      success: false,
      message: `internal server error`,
    });
  }
};

module.exports = authenticateUser;
