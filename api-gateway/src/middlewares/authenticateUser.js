const logger = require('../utils/logger')
const jwt = require('jsonwebtoken')
const validateToken = async (req, res, next) => {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]
    if(!token) {
        logger.warn(`Token not provided by user`)
        return res.status(403).json({
            success: false,
            message: `token credentials not provided`
        })
    }
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if(err) {
            logger.error(`Could not verify provided token`, err)
            return res.status(403).json({
                success: false,
                message: `could not verify provided token`
            })
        }

        req.user = user;
        next()

    })
}

module.exports = validateToken;