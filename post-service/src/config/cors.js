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
            }
            else {
                cb(new Error('Access to origin blocked by CORS policy'))
            }
        },
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
        credentials: true,
        allowedHeaders: ['x-user-id', 'Content-Type', 'Authorization', 'Accept-Version'],
        exposedHeaders: ['X-Total-Count'],
        optionsSuccessStatus: true,
        preflightContinue: false,
        maxAge: 600    
    })
}

module.exports = useCors;