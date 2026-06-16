const logger = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
    if(err) {
        logger.error(`An error occured while processing the request`, err.stack)
        return res.status(err.status || 500).json({
            success: false,
            message: err.message || 'error processing the request'
        })
    }
    else {
        next()
    }
}

module.exports = errorHandler;