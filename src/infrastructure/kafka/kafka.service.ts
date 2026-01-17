import { Kafka, Producer, Consumer, ConsumerSubscribeTopics, EachMessagePayload } from 'kafkajs';
import { config } from '../../config/config';

export class KafkaService {
    private kafka: Kafka;
    private producer: Producer;
    private consumers: Consumer[] = [];
    private admin: any; // Lazy init admin

    constructor() {
        this.kafka = new Kafka({
            clientId: config.kafka.clientId,
            brokers: config.kafka.brokers,
        });
        this.producer = this.kafka.producer();
        this.producer = this.kafka.producer();
    }

    public async connectProducer(): Promise<void> {
        try {
            await this.producer.connect();
            console.log('Kafka Producer connected');
        } catch (error) {
            console.error('Error connecting Kafka Producer:', error);
            throw error;
        }
    }

    // connectProducer is fine. remove connectConsumer as it is ambiguous now, or keep it empty
    public async connectConsumer(): Promise<void> {
        // Deprecated or no-op as consumers are connected on subscribe
    }

    public async send(topic: string, message: object): Promise<void> {
        try {
            await this.producer.send({
                topic,
                messages: [{ value: JSON.stringify(message) }],
            });
            console.log(`Message sent to topic ${topic}`);
        } catch (error) {
            console.error(`Error sending message to ${topic}:`, error);
            throw error;
        }
    }

    public async subscribe(groupId: string, topics: string[], eachMessage: (payload: EachMessagePayload) => Promise<void>): Promise<void> {
        try {
            const consumer = this.kafka.consumer({ groupId });
            await consumer.connect();
            await consumer.subscribe({ topics, fromBeginning: false });
            await consumer.run({
                eachMessage,
            });
            this.consumers.push(consumer);
            console.log(`Consumer (Group: ${groupId}) subscribed to topics: ${topics.join(', ')}`);
        } catch (error) {
            console.error('Error subscribing to topics:', error);
            throw error;
        }
    }

    public async disconnect(): Promise<void> {
        await this.producer.disconnect();
        for (const consumer of this.consumers) {
            await consumer.disconnect();
        }
        if (this.admin) {
            await this.admin.disconnect();
        }
    }

    public async checkHealth(): Promise<boolean> {
        try {
            if (!this.admin) {
                this.admin = this.kafka.admin();
            }
            await this.admin.connect();
            await this.admin.listTopics();
            await this.admin.disconnect(); // Disconnect to save resources or keep open? Better disconnect for status check.
            // Actually keeping connected is faster but for random status checks connecting/disconnecting is safer against stale state.
            // Let's just keep it simple: connect, list, return true.
            return true;
        } catch (error) {
            console.error('Kafka Health Check Failed:', error);
            return false;
        }
    }
}

export const kafkaService = new KafkaService();
