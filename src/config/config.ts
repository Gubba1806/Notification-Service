import dotenv from 'dotenv';
dotenv.config();

export const config = {
    port: process.env.PORT || 3000,
    kafka: {
        brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
        clientId: process.env.KAFKA_CLIENT_ID || 'notification-service',
        groupId: process.env.KAFKA_GROUP_ID || 'notification-group',
    },
    redis: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
    },
    postgres: {
        host: process.env.POSTGRES_HOST || 'localhost',
        port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
        username: process.env.POSTGRES_USER || 'admin',
        password: process.env.POSTGRES_PASSWORD || 'password',
        database: process.env.POSTGRES_DB || 'notification_db',
    },
    email: {
        host: process.env.SMTP_HOST || 'smtp.ethereal.email',
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        user: process.env.SMTP_USER || 'user',
        pass: process.env.SMTP_PASS || 'pass',
    },
    sms: {
        accountSid: process.env.TWILIO_ACCOUNT_SID || 'AC_mock_sid',
        authToken: process.env.TWILIO_AUTH_TOKEN || 'mock_token',
        fromNumber: process.env.TWILIO_FROM_NUMBER || '+15005550006',
    },
    push: {
        serviceAccountPath: process.env.FCM_SERVICE_ACCOUNT_PATH || './service-account.json',
    },
};
