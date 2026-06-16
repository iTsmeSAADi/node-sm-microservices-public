const amqp = require("amqplib");
const logger = require("./logger");

let connection = null;
let channel = null;

const exchange = `socialmedia_microservice`;

const connectToRabbitMQ = async () => {
  try {
    logger.info("Establishing rabbitMQ connection");
    connection = await amqp.connect(process.env.RABBITMQ_URL);
    channel = await connection.createChannel();
    await channel.assertExchange(exchange, "topic", { durable: false });
    logger.info(`Connected to RabbitMQ server`);
    return channel;
  } catch (error) {
    logger.error(`Error connecting to RabbitMQ server ${error}`);
    process.exit(1);
  }
};

const publishEvent = async (routingKey, message) => {
  if (!channel) {
    await connectToRabbitMQ();
  }

  channel.publish(exchange, routingKey, Buffer.from(JSON.stringify(message)));
  logger.info("Event published", routingKey);
};

module.exports = { connectToRabbitMQ, publishEvent };
