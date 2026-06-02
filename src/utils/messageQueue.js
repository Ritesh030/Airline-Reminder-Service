const amqplib = require('amqplib');
const { MESSAGE_BROKER_URL, EXCHANGE_NAME } = require('../config/serverConfig');

const createChannel = async () => {
    try {
        const connection = await amqplib.connect(MESSAGE_BROKER_URL); // to connect to the message broker
        const channel = await connection.createChannel();  // channel make an connection pipeline from our server to the rabbitmq server or any broker
        await channel.assertExchange(EXCHANGE_NAME, 'direct', false); // helps to distribute the messages to certail queues
        // we can create multiple exchange_name/distributers for diffrent services like if we want to use this for payment service as well
        return channel;
    } catch (error) {
        console.log('Error creating channel:', error.message);
        throw error;
    }
}

const subscribeMessage = async (channel, service, binding_key) => {
    try {
        const applicationQueue = await channel.assertQueue('REMINDER_QUEUE');

        channel.bindQueue(applicationQueue.queue, EXCHANGE_NAME, binding_key);
        console.log(`Subscribed to queue: ${applicationQueue.queue} with binding key: ${binding_key}`);

        channel.consume(applicationQueue.queue, msg => {
            if (msg) {
                console.log('received data from RabbitMQ');
                console.log(msg.content.toString());
                try {
                    const payload = JSON.parse(msg.content.toString());
                    console.log('Parsed payload:', payload);
                    service(payload);
                } catch (parseError) {
                    console.log('Error parsing message:', parseError.message);
                }
                channel.ack(msg);
            }
        });
    } catch (error) {
        console.log('Error in subscribeMessage:', error.message);
        throw error;
    }

}

const publishMessage = async (channel, binding_key, message) => {
    try {
        await channel.assertQueue('REMINDER_QUEUE');
        await channel.publish(EXCHANGE_NAME, binding_key, Buffer.from(message));
    } catch (error) {
        throw error;
    }
}

module.exports = {
    subscribeMessage,
    createChannel,
    publishMessage
}