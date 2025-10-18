// publisher.js
const fastify = require('fastify')({ logger: true });
const amqp = require('amqplib');

// Configurações da Fila
const AMQP_URL = 'amqp://localhost'; // Altere se o seu RabbitMQ estiver em outro lugar
const QUEUE_NAME = 'minha_fila_fastify';

let channel, connection;

/**
 * Conecta ao RabbitMQ e configura o canal.
 */
async function connectMQ() {
    try {
        connection = await amqp.connect(AMQP_URL);
        channel = await connection.createChannel();
        // Garante que a fila existe
        await channel.assertQueue(QUEUE_NAME, {
            durable: true // A fila persistirá mesmo após o restart do RabbitMQ
        });
        fastify.log.info('Conectado ao RabbitMQ com sucesso.');
    } catch (error) {
        fastify.log.error('Erro ao conectar ao RabbitMQ:', error.message);
        // Tenta reconectar após um tempo
        setTimeout(connectMQ, 5000);
    }
}

// 1. Hook para conectar ao MQ antes de iniciar o Fastify
fastify.addHook('onReady', async () => {
    await connectMQ();
});

// 2. Rota para publicar mensagens
fastify.post('/publish', async (request, reply) => {
    if (!channel) {
        reply.code(503).send({ error: 'Serviço de Mensagens indisponível. Tentando reconectar.' });
        return;
    }

    const message = request.body.message || 'Mensagem de teste Fastify';
    const msgBuffer = Buffer.from(message);

    try {
        // Envia a mensagem para a fila
        const sent = channel.sendToQueue(QUEUE_NAME, msgBuffer, {
            persistent: true // Torna a mensagem persistente
        });

        if (sent) {
            fastify.log.info(`[x] Publicado: "${message}"`);
            reply.send({ status: 'Publicado com sucesso', message: message });
        } else {
            // Este caso raramente acontece e indica que o canal está cheio.
            reply.code(503).send({ error: 'Erro ao publicar (canal cheio)' });
        }
    } catch (error) {
        fastify.log.error('Erro ao publicar mensagem:', error.message);
        reply.code(500).send({ error: 'Erro interno ao publicar mensagem.' });
    }
});

/**
 * Inicia o servidor Fastify.
 */
const start = async () => {
    try {
        await fastify.listen({ port: 3000 });
        fastify.log.info(`Servidor Publisher rodando em http://localhost:3000`);
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();