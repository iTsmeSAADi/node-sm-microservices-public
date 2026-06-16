const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectToDB = async (db_url) => {
    try {
        await mongoose.connect(db_url)
        logger.info(`MongoDB connection successful`, db_url)
    } catch (error) {
        logger.error(`Error while connecting to DB ${error.stack}`)
        process.exit(1)
    }
}

module.exports = connectToDB;