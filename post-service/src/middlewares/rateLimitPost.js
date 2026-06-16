const Redis = require('ioredis')
const {RedisStore} = require('rate-limit-redis')
const {rateLimit} = require('express-rate-limit')

const redisClient = new Redis(process.env.REDIS_URL)

const rateLimitRoutes = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    legacyHeaders: false,
    standardHeaders: true,
    store: new RedisStore({
        sendCommand: (...args) => redisClient.call(...args)
    })
})

module.exports = rateLimitRoutes;