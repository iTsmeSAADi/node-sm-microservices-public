const cors = require('cors')

const useCors = () => {
    return cors({
        origin: (origin, cb) => {
            const allowedOrigins = [
                'http://localhost:3000',
                'https://mydomain.com'
            ]
            if(!origin || allowedOrigins.includes(origin)) {
                cb(null, true)
            } else {
                cb(new Error('Request origin restricted by CORS policy'))
            }
        },
        credentials: true,
        allowedHeaders: ['Authorization', 'Accept-Version', 'Content-Type'],
        exposedHeaders: ['X-Total-Count'],
        optionsSuccessStatus: true,
        preflightContinue: false,
        maxAge: 600,
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    })
}

module.exports = useCors;