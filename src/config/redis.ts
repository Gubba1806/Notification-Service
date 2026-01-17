import { createClient } from 'redis';
import { config } from '../config/config';

const redisClient = createClient({
    url: config.redis.url,
});

redisClient.on('error', (err) => console.log('Redis Client Error', err));

export const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log('Redis connected successfully');
    } catch (error) {
        console.error('Redis connection failed:', error);
        process.exit(1);
    }
};

export default redisClient;
