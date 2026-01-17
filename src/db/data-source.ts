import { DataSource } from 'typeorm';
import { config } from '../config/config';
import { User } from '../modules/preferences/user.entity';
import { ScheduledNotification } from '../modules/scheduler/scheduled-notification.entity';
import { Order } from '../modules/mock/order.entity';

// 1. Main Notification DB (Logs, etc - currently empty of entities but good to keep as core)
export const AppDataSource = new DataSource({
    type: 'postgres',
    host: config.postgres.host,
    port: config.postgres.port,
    username: config.postgres.username,
    password: config.postgres.password,
    database: config.postgres.database, // notification_db
    synchronize: true,
    logging: false,
    entities: [],
    subscribers: [],
});

// 2. Preferences DB
export const PreferencesDataSource = new DataSource({
    type: 'postgres',
    host: config.postgres.host,
    port: config.postgres.port,
    username: config.postgres.username,
    password: config.postgres.password,
    database: 'preferences_db',
    synchronize: true,
    logging: false,
    entities: [User],
});

// 3. Scheduler DB
export const SchedulerDataSource = new DataSource({
    type: 'postgres',
    host: config.postgres.host,
    port: config.postgres.port,
    username: config.postgres.username,
    password: config.postgres.password,
    database: 'scheduler_db',
    synchronize: true,
    logging: false,
    entities: [ScheduledNotification],
});

// 4. Orders DB (Mock)
export const OrdersDataSource = new DataSource({
    type: 'postgres',
    host: config.postgres.host,
    port: config.postgres.port,
    username: config.postgres.username,
    password: config.postgres.password,
    database: 'orders_db',
    synchronize: true,
    logging: false,
    entities: [Order],
});

export const connectDB = async () => {
    try {
        await Promise.all([
            AppDataSource.initialize(),
            PreferencesDataSource.initialize(),
            SchedulerDataSource.initialize(),
            OrdersDataSource.initialize()
        ]);
        console.log('All Databases (Notification, Preferences, Scheduler, Orders) connected successfully');
    } catch (error) {
        console.error('Database connection failed:', error);
        process.exit(1);
    }
};
