import { Request, Response } from 'express';
import redisClient from '../../config/redis';
import { kafkaService } from '../../infrastructure/kafka/kafka.service';
import { AppDataSource, PreferencesDataSource, SchedulerDataSource, OrdersDataSource } from '../../db/data-source';

export class SystemStatusController {
    private async getStatusData() {
        const status = {
            redis: 'Unknown',
            kafka: 'Unknown',
            postgres_main: 'Unknown',
            postgres_prefs: 'Unknown',
            postgres_sched: 'Unknown',
            postgres_orders: 'Unknown',
            timestamp: new Date().toISOString()
        };

        // 1. Check Redis
        try {
            await redisClient.ping();
            status.redis = 'Online';
        } catch (e) {
            status.redis = 'Offline';
        }

        // 2. Check Kafka
        try {
            const isKafkaHealthy = await kafkaService.checkHealth();
            status.kafka = isKafkaHealthy ? 'Online' : 'Offline';
        } catch (e) {
            status.kafka = 'Offline';
        }

        // 3. Check Postgres Databases
        const checkDB = async (ds: any) => {
            try {
                if (ds.isInitialized) {
                    await ds.query('SELECT 1');
                    return 'Online';
                }
                return 'Connecting...';
            } catch (e) {
                return 'Offline';
            }
        };

        status.postgres_main = await checkDB(AppDataSource);
        status.postgres_prefs = await checkDB(PreferencesDataSource);
        status.postgres_sched = await checkDB(SchedulerDataSource);
        status.postgres_orders = await checkDB(OrdersDataSource);

        return status;
    }

    async checkHealth(req: Request, res: Response) {
        const status = await this.getStatusData();

        const html = `
        <!DOCTYPE html>
        <html>
        <head>
            <title>System Status - Notification Service</title>
            <style>
                body { font-family: sans-serif; padding: 40px; background: #f4f4f9; }
                h1 { color: #333; }
                .card { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 2px 5px rgba(0,0,0,0.1); max-width: 400px; margin-bottom: 20px; }
                .item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
                .item:last-child { border-bottom: none; }
                .status { font-weight: bold; }
                .online { color: green; }
                .offline { color: red; }
                .unknown { color: orange; }
            </style>
            <meta http-equiv="refresh" content="5">
        </head>
        <body>
            <h1>System Status</h1>
            <div class="card">
                <div class="item">
                    <span>Redis</span>
                    <span class="status ${status.redis.toLowerCase()}">${status.redis}</span>
                </div>
                <div class="item">
                    <span>Kafka</span>
                    <span class="status ${status.kafka.toLowerCase()}">${status.kafka}</span>
                </div>
                <div class="item">
                    <span>Postgres (Main)</span>
                    <span class="status ${status.postgres_main.toLowerCase()}">${status.postgres_main}</span>
                </div>
                <div class="item">
                    <span>Postgres (Prefs)</span>
                    <span class="status ${status.postgres_prefs.toLowerCase()}">${status.postgres_prefs}</span>
                </div>
                <div class="item">
                    <span>Postgres (Sched)</span>
                    <span class="status ${status.postgres_sched.toLowerCase()}">${status.postgres_sched}</span>
                </div>
                <div class="item">
                    <span>Postgres (Orders)</span>
                    <span class="status ${status.postgres_orders.toLowerCase()}">${status.postgres_orders}</span>
                </div>
                 <div class="item">
                    <span>Last Updated</span>
                    <span>${new Date().toLocaleTimeString()}</span>
                </div>
            </div>
        </body>
        </html>
        `;

        res.send(html);
    }

    async getHealthJSON(req: Request, res: Response) {
        const status = await this.getStatusData();
        res.json(status);
    }
}

export const systemStatusController = new SystemStatusController();
