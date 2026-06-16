const amqp = require('amqplib');
const logger = require('../utils/logger');

let connection = null;
let channel = null;

const exchange = 'socialmedia_microservice'

const connectToRabbitMQ = async () => {
    try {
        connection = await amqp.connect(process.env.RABBITMQ_URL)
        channel = await connection.createChannel()
        await channel.assertExchange(exchange, 'topic', {durable: false})
        logger.info(`RabbitMQ connection established`)
        return channel;
    } catch (error) {
        logger.error(`Error connecting to rabbitMQ server ${error}`)
        process.exit(1)
    }
}

const publishEvent = async (key, message) => {
    if(!channel) {
        await connectToRabbitMQ()
    }
    channel.publish(exchange, key, Buffer.from(JSON.stringify(message)))
    logger.info(`Event published`, key)
}

const consumeEvent = async (key, cb) => {
    if(!channel) {
        await connectToRabbitMQ()
    }

    const q = await channel.assertQueue("", {exclusive: true})
    await channel.bindQueue(q.queue, exchange, key)
    channel.consume(q.queue, (msg) => {
        const content = JSON.parse(msg.content.toString())
        cb(content)
        channel.ack(msg)
    })
    logger.info(`Event consumed: ${key}`)
}


module.exports = {
    connectToRabbitMQ,
    publishEvent,
    consumeEvent
}
