import { LessThanOrEqual } from 'typeorm';
import { SchedulerDataSource } from '../../db/data-source';
import { ScheduledNotification } from './scheduled-notification.entity';
import { notificationService } from '../notification/notification.service';
import { NotificationRequest } from '../notification/notification.dto';

export class SchedulerService {
    private repo = SchedulerDataSource.getRepository(ScheduledNotification);

    async schedule(payload: NotificationRequest, scheduledAt: Date) {
        const notification = this.repo.create({
            payload,
            scheduledAt,
            status: 'pending',
        });
        return await this.repo.save(notification);
    }

    async processDueNotifications() {
        const now = new Date();

        // Find due notifications
        const dueNotifications = await this.repo.find({
            where: {
                scheduledAt: LessThanOrEqual(now),
                status: 'pending',
            },
            take: 100, // Process in batches
        });

        for (const notification of dueNotifications) {
            try {
                await notificationService.sendNotification(notification.payload as NotificationRequest);
                notification.status = 'processed';
            } catch (error) {
                console.error(`Failed to process scheduled notification ${notification.id}`, error);
                notification.status = 'failed';
            }
            await this.repo.save(notification);
        }

        if (dueNotifications.length > 0) {
            console.log(`Processed ${dueNotifications.length} scheduled notifications`);
        }
    }

    start() {
        // Poll every minute
        setInterval(() => this.processDueNotifications(), 60000);
        console.log('Scheduler started');
    }
}

export const schedulerService = new SchedulerService();
