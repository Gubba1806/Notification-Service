import twilio from 'twilio';
import { config } from '../../config/config';
import { kafkaService } from '../../infrastructure/kafka/kafka.service';

export class SmsConsumer {
    private client: twilio.Twilio;

    constructor() {
        this.client = twilio(config.sms.accountSid, config.sms.authToken);
    }

    async start() {
        await kafkaService.subscribe('notification-group-sms', ['notification.sms'], async (payload) => {
            try {
                const message = JSON.parse(payload.message.value?.toString() || '{}');
                console.log('Processing SMS:', message);

                await this.client.messages.create({
                    body: message.body,
                    from: config.sms.fromNumber,
                    to: message.to,
                });

                console.log('SMS sent successfully');
            } catch (error) {
                console.error('Failed to send SMS:', error);
            }
        });
    }
}

export const smsConsumer = new SmsConsumer();
