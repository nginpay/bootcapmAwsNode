// subscriber.js
const amqp = require('amqplib');

// Configurações da Fila
const AMQP_URL = 'amqp://localhost'; // Altere se o seu RabbitMQ estiver em outro lugar
const QUEUE_NAME = 'minha_fila_fastify';

/**
 * Conecta ao RabbitMQ e começa a consumir mensagens.
 */
async function startConsumer() {
    console.log("Iniciando o Subscriber...");
    try {
        const connection = await amqp.connect(AMQP_URL);
        const channel = await connection.createChannel();

        // Garante que a fila existe e tem as mesmas propriedades do Publisher
        await channel.assertQueue(QUEUE_NAME, { durable: true });
        console.log(`[*] Aguardando mensagens em "${QUEUE_NAME}". Para sair, pressione CTRL+C`);

        // Define quantos acknowledgements (acks) o worker pode ter antes de confirmar o processamento
        channel.prefetch(1);

        channel.consume(QUEUE_NAME, (msg) => {
            if (msg !== null) {
                const content = msg.content.toString();
                console.log(` [x] Recebido: "${content}"`);

                // --- Simulação de Processamento ---
                // Simula um trabalho demorado
                setTimeout(() => {
                    console.log(` [✓] Processamento concluído para: "${content}"`);
                    // Confirma que a mensagem foi processada com sucesso
                    channel.ack(msg); 
                }, 5000); // Processa por 5 segundos
                // ---------------------------------
            }
        }, {
            // noAck: false por padrão, o que significa que precisamos confirmar (ack) o recebimento.
            // Isso garante que a mensagem seja re-enviada se o consumidor cair antes de confirmar.
        });

    } catch (error) {
        console.error('Erro ao conectar ou consumir mensagens:', error.message);
        // Tenta reconectar após um tempo
        setTimeout(startConsumer, 5000);
    }
}

startConsumer();