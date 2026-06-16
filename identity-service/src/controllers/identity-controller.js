const logger = require("../utils/logger");
const UserModel = require("../models/User");
const { validateRegistration, validateLogin } = require("../utils/validation");
const generateTokens = require("../utils/generateTokens");
const RefreshTokenModel = require("../models/RefreshToken");
// user registration

const registerUser = async (req, res) => {
  // 1. log the user entry
  logger.info("Registration endpoint hit");

  try {
    // 2. validate the body sent by the user
    const { error } = validateRegistration(req.body);

    // 3. if any error then log that error and send relevant response to the user
    if (error) {
      logger.error("User validation error", error.details[0].message);
      return res.status(400).json({
        // return the response and close further processing immediatly
        success: false,
        message: error.details[0].message,
      });
    }

    // 4. destructure the req.body
    const { username, email, password } = req.body;

    // 5. see if this user already exists in the database
    let user = await UserModel.findOne({
      $or: [{ username }, { email }],
    }); // security check using both username and email

    // 6. if user account already exists, log it using the logger and inform the user as well
    if (user) {
      logger.error("User with this username or email already exists", {
        username,
        email,
      });
      return res.status(400).json({
        success: false,
        message: "User with this username or email already exists",
      });
    }
    // 7. save the new user accordingly
    user = new UserModel({
      username,
      email,
      password,
    });
    await user.save();
    logger.info("User created successfully", user._id, { username, email });
    const { accessToken, refreshToken } = await generateTokens(user);
    res.status(201).json({
      success: true,
      message: "user registered successfully",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error("Registration error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// user login

const loginUser = async (req, res) => {
  logger.info(`Login endpoint hit`);
  try {
    const { error } = validateLogin(req.body);
    if (error) {
      logger.error("User validation error", error.details[0].message);
      return res.status(400).json({
        // return the response and close further processing immediatly
        success: false,
        message: error.details[0].message,
      });
    }
    const { email, password } = req.body;
    const user = await UserModel.findOne({ email });
    if (!user) {
      logger.error("User with this email does not exist", {
        email,
      });
      return res.status(400).json({
        success: false,
        message: "user with this email does not exist",
      });
    }

    const isPasswordMatched = await user.comparePassword(password);
    if (!isPasswordMatched) {
      logger.error("Invalid user credentials");
      return res.status(400).json({
        success: false,
        message: "invalid user credentials",
      });
    }

    const { accessToken, refreshToken } = await generateTokens(user);
    res.status(201).json({
      success: true,
      message: "user logged in successfully",
      accessToken,
      refreshToken,
    });
  } catch (error) {
    logger.error("Login error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// refresh token

const createRefreshToken = async (req, res) => {
  logger.info(`CreateRefreshToken endpoint hit`);
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      logger.error("Refresh token is required");
      return res.status(400).json({
        success: false,
        message: "refresh token is required",
      });
    }
    const storedToken = await RefreshTokenModel.findOne({
      token: refreshToken,
    });
    if (!storedToken || storedToken.expiresAt < new Date()) {
      logger.error("Invalid or expired refresh token");
      return res.status(400).json({
        success: false,
        message: "invalid or expired refresh token",
      });
    }

    const tokenUser = await UserModel.findById(storedToken.user);

    if (!tokenUser) {
      logger.error("User associated to this token does not exist", storedToken);
      return res.status(400).json({
        success: false,
        message: "user associated to this token does not exist",
      });
    }

    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      generateTokens(tokenUser);

    await RefreshTokenModel.deleteOne({ _id: storedToken._id });
    res.status(201).json({
      success: true,
      message: "New tokens generated successfully",
      newAccessToken,
      newRefreshToken,
    });
  } catch (error) {
    logger.error("CreateRefreshToken error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// logout

const logoutUser = async (req, res) => {
  logger.info("Logout endpoint hit");

  try {
        const { refreshToken } = req.body;
    if (!refreshToken) {
      logger.error("Refresh token is required");
      return res.status(400).json({
        success: false,
        message: "refresh token is required",
      });
    }

    await RefreshTokenModel.deleteOne({ token: refreshToken });
      logger.error("Refresh token deleted for logout");
      return res.status(201).json({
        success: true,
        message: "logout successful",
      });
  } catch (error) {
    logger.error("Error while logging out:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = { registerUser, loginUser, createRefreshToken, logoutUser };
