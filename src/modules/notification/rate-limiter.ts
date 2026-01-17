import { Request, Response, NextFunction } from 'express';
import redisClient from '../../config/redis';

export const rateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip;
    const key = `rate_limit:${ip}`;
    const limit = 10; // 10 requests per minute
    const windowSeconds = 60;

    try {
        const requests = await redisClient.incr(key);

        if (requests === 1) {
            await redisClient.expire(key, windowSeconds);
        }

        if (requests > limit) {
            return res.status(429).json({ error: 'Too many requests' });
        }

        return next();
    } catch (error) {
        console.error('Rate limit error:', error);
        return next(); // Fail open if Redis is down
    }
};
