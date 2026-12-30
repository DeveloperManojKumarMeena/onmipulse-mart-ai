const amqplib = require('amqplib');


let channel, connection;

const connectToRabbitMq = async () => {
    if (connection) return connection;

    try {
        connection = await amqplib.connect(process.env.RABBITMQ_URL)
        console.log('Connected to RabbitMQ');
        channel = await connection.createChannel();

    } catch (error) {
        console.log(`Error connection to RabbitMQ : ${error}`)
    }

}

const publishToQueue = async (queueName, data = {}) => {
    if (!channel || !connection) { await connectToRabbitMq() }

    await channel.assertQueue(queueName, {
        durable: true
    })

    channel.sendToQueue(queueName, Buffer.from(JSON.stringify(data)));

    console.log('Message sent to queue:', queueName, data)
}

const subscribeToQueue = async (queueName, callback) => {

    if (!channel || !connection) await connectToRabbitMq()

    await channel.assertQueue(queueName, {
        durable: true
    })

    channel.consume(queueName, async (msg) => {
        if (msg !== null) {
            const data = JSON.parse(msg.content.toString());
            await callback(data);
            channel.ack(msg);
        }
    })
}

module.exports = { channel, connection, connectToRabbitMq, publishToQueue, subscribeToQueue }