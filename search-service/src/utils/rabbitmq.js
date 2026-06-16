const amqp = require('amqplib')
const logger = require('./logger')


let connection = null;
let channel = null;

const EXCHANGE = 'socialmedia_microservice'

const connectToRabbitMQ = async () => {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL)
        channel = await connection.createChannel()
        await channel.assertExchange(EXCHANGE, 'topic', {durable: false})
        logger.info(`RabbitMQ conneciton established`)
        return channel;
    } catch (error) {
        logger.error(`An error occured while conencting to RabbitMQ server ${error}`)
        process.exit(1)
    }
}

const publishEvent = async (routingKey, message) => {
    if(!channel) {
        connectToRabbitMQ()
    }

    await channel.publish(EXCHANGE, routingKey, message)
    logger.info(`Event published: ${routing}`)
}

const consumeEvent = async (bindingKey, cb) => {
    if(!channel) {
        connectToRabbitMQ()
    }
    const q = await channel.assertQueue("", {exclusive: true})
    await channel.bindQueue(q.queue, EXCHANGE, bindingKey)
    channel.consume(q.queue, (msg) => {
        const content = msg.content.toString()
        cb(content)
        channel.ack(msg)
    })

    logger.info(`Event consumed: ${bindingKey}`)
}


module.exports = {
    connectToRabbitMQ,
    publishEvent,
    consumeEvent
}