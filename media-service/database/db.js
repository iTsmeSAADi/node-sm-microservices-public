const mongoose = require('mongoose');
const logger = require('../src/utils/logger');

const connectToDB = async (url) => {
    try {
        await mongoose.connect(url)
        logger.info(`Connected to mongodb`)
    } catch (error) {
        logger.error(`Error while connecting to DB ${error.stack}`)
        process.exit(1)
    }
}

module.exports = connectToDB;