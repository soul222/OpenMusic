const amqp = require('amqplib');

const ProducerService = {
  sendMessage: async (queue, message) => {
    const connection = await amqp.connect(process.env.RABBITMQ_SERVER);
    const channel = await connection.createChannel();
    await channel.assertQueue(queue, { durable: true });

    channel.sendToQueue(queue, Buffer.from(JSON.stringify(message)), { persistent: true });
    console.log('📩 Message sent to queue:', queue, 'data:', message);

    await channel.close();
    await connection.close();
    console.log('🔍 RABBITMQ_SERVER =', process.env.RABBITMQ_SERVER);
  },
};

module.exports = ProducerService;
