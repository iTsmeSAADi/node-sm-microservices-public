const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const RefreshTokenModel = require('../models/RefreshToken')
const generateTokens = async (user) => {
  // 1. create accessToken - JWT TOKEN
  const accessToken = jwt.sign(
    {
      userId: user._id,
      userName: user.username,
      userEmail: user.email
    },
    process.env.JWT_SECRET,
    { expiresIn: "60m" },
  );

  // 2. create refresh token - generate token, expiresAt and user (which is already sent from parameters) as required by RefreshToken Model
  const refreshToken = crypto.randomBytes(40).toString("hex"); // generate a complex hex string for refreshtoken
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // refresh token expires in 7 days from today

 // 3. create / save the above generated refresh token in RefreshToken Model
  await RefreshTokenModel.create({
    token: refreshToken,
    user: user._id,
    expiresAt
  })

//  4. return both access and refresh tokens to be used by other controllers
return {accessToken, refreshToken} 
};

module.exports = generateTokens;
