import { Request, Response } from 'express';
import { notificationService } from './notification.service';
import { NotificationRequest } from './notification.dto';

export class NotificationController {
    async send(req: Request, res: Response) {
        try {
            const request: NotificationRequest = req.body;

            if (!request.channel || !request.to || !request.body) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            const result = await notificationService.sendNotification(request);
            return res.status(202).json(result);
        } catch (error: any) {
            return res.status(400).json({ error: error.message || 'Failed to send notification' });
        }
    }
}

export const notificationController = new NotificationController();
