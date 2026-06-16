const logger = require("../utils/logger")

const verifyUser = async (req, res, next) => {
    try {
        const userId = req.headers['x-user-id']
        if(!userId) {
            logger.warn(`User id not provided for the request`)
            return res.status(401).json({
                success: false,
                message: `invalid or missing user id`
            })
        }

        req.user = {userId}
        next()

    } catch (error) {
        logger.error(`An error occured while verifying user id ${error}`)
        res.status(500).json({
            success: false,
            message: `internal server error`
        })
    }
}

module.exports = verifyUser;