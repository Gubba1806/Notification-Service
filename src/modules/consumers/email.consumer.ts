import nodemailer from 'nodemailer';
import { config } from '../../config/config';
import { kafkaService } from '../../infrastructure/kafka/kafka.service';

export class EmailConsumer {
    private transporter: nodemailer.Transporter;

    constructor() {
        this.transporter = nodemailer.createTransport({
            host: config.email.host,
            port: config.email.port,
            auth: {
                user: config.email.user,
                pass: config.email.pass,
            },
        });
    }

    async start() {
        await kafkaService.subscribe('notification-group-email', ['notification.email'], async (payload) => {
            try {
                const message = JSON.parse(payload.message.value?.toString() || '{}');
                console.log('Processing Email:', message);

                await this.transporter.sendMail({
                    from: `"Notification Service" <${config.email.user}>`,
                    to: message.to,
                    subject: message.subject || 'Notification',
                    text: message.body,
                });

                console.log('Email sent successfully');
            } catch (error) {
                console.error('Failed to send email:', error);
                // Implement retry logic or DLQ here
            }
        });
    }
}

export const emailConsumer = new EmailConsumer();
