import { kafkaService } from '../../infrastructure/kafka/kafka.service';
import { NotificationRequest } from './notification.dto';
import { preferencesService } from '../preferences/preferences.service';

export class NotificationService {
    async sendNotification(request: NotificationRequest) {
        // 1. Validate Preferences (if userId is provided)
        if (request.userId) {
            const user = await preferencesService.getUser(request.userId);
            if (user) {
                // Check if user has opted out of this channel
                if (!user.preferences.channels[request.channel]) { // channels[request.channel] is safe?
                    throw new Error(`User has opted out of ${request.channel}`);
                }
            }
        }

        // 2. Publish to Kafka
        const topic = `notification.${request.channel}`;
        await kafkaService.send(topic, request);

        return { status: 'queued', topic };
    }
}

export const notificationService = new NotificationService();
