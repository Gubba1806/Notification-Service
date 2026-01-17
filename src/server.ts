import 'reflect-metadata';
import app from './app';
import { config } from './config/config';
import { connectDB } from './db/data-source';
import { kafkaService } from './infrastructure/kafka/kafka.service';
import { connectRedis } from './config/redis';
import { emailConsumer } from './modules/consumers/email.consumer';
import { smsConsumer } from './modules/consumers/sms.consumer';
import { pushConsumer } from './modules/consumers/push.consumer';
import { schedulerService } from './modules/scheduler/scheduler.service';

const startServer = async () => {
  try {
    // Connect to Database
    await connectDB();

    // Connect to Redis
    await connectRedis();

    // Connect to Kafka Producer
    await kafkaService.connectProducer();
    await kafkaService.connectConsumer();

    // Start Consumers
    emailConsumer.start();
    smsConsumer.start();
    pushConsumer.start();

    // Start Scheduler
    schedulerService.start();

    app.listen(config.port, () => {
      console.log(`Server is running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
