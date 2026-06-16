const cors = require('cors')
const logger = require('../utils/logger')

const useCors = () => {
    return cors({
        origin: (origin, cb) => {
            const allowedOrigins = [
                'http://localhost:3000',
                'https://mydomain.com'
            ]
            if(!origin || allowedOrigins.includes(origin)) {
                cb(null, true)
            }
            else {
                logger.error('Request origin not allowed by CORS')
                cb(new Error('Origin not allowed'))
            }
        },

        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true,
        allowedHeaders: ['Accept-Version', 'Content-Type', 'Authorization'],
        exposedHeaders: ['X-Total-Count'],
        maxAge: 600,
        optionsSuccessStatus: true,
        preflightContinue: false
    })
}

module.exports = useCors;