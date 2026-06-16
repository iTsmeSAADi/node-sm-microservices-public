const mongoose = require('mongoose')
const logger = require('../utils/logger')

const connectToDB = async (db_url) => {
    try {
        await mongoose.connect(db_url)
        logger.info('Mongodb connection established')
    } catch (error) {
                logger.error(`Error while connecting to DB ${error.stack}`)

    }
}

module.exports = connectToDB;