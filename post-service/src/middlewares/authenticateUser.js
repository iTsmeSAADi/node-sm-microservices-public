const logger = require("../utils/logger");

const authenticateUser = async (req, res, next) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    logger.warn(`Invalid access to createPost route`);
    return res.status(401).json({
      success: false,
      message: `user auth failed while creating a new post`,
    });
  }
  req.user = { userId };
  next();
};

module.exports = authenticateUser;
