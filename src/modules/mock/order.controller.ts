import { Request, Response } from 'express';
import { notificationService } from '../notification/notification.service';
import { OrdersDataSource } from '../../db/data-source';
import { Order } from './order.entity';

export class OrderController {
    private orderRepo = OrdersDataSource.getRepository(Order);

    async placeOrder(req: Request, res: Response) {
        try {
            const { userId, item, amount, channels = ['email'], recipientData = {} } = req.body;

            // Simulate processing delay
            await new Promise(resolve => setTimeout(resolve, 800));

            // Save Order to DB
            const order = this.orderRepo.create({
                userId: userId || 'guest',
                item,
                amount,
                channel: channels.join(','), // Store as comma-separated string
                status: 'processed'
            });
            const savedOrder = await this.orderRepo.save(order);
            const orderId = savedOrder.id; // Use UUID from DB

            // Trigger Notifications for each channel
            const notificationPromises = channels.map((ch: any) => {
                let to = req.body.to || 'test-recipient'; // Fallback
                if (recipientData && recipientData[ch]) {
                    to = recipientData[ch];
                }

                return notificationService.sendNotification({
                    userId: userId || 'guest',
                    channel: ch,
                    to: to,
                    subject: `Order Confirmation: ${orderId}`,
                    body: `Thank you for your order! You purchased ${item} for $${amount}. Your order ID is ${orderId}.`,
                });
            });

            await Promise.all(notificationPromises);

            res.status(201).json({
                success: true,
                message: 'Order placed successfully',
                orderId,
                notification: `Sent via ${channels.join(', ')}`
            });

        } catch (error: any) {
            console.error('Order Failed:', error);
            res.status(500).json({ success: false, error: error.message });
        }
    }
}

export const orderController = new OrderController();
