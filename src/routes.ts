import { Router } from 'express';
import { notificationController } from './modules/notification/notification.controller';
import { preferencesController } from './modules/preferences/preferences.controller';
import { rateLimiter } from './modules/notification/rate-limiter';

import { systemStatusController } from './modules/system/system-status.controller';

import { orderController } from './modules/mock/order.controller';

const router = Router();

// System Status
// System Status
router.get('/status', (req, res) => systemStatusController.getHealthJSON(req, res)); // JSON Data at /api/status

// Mock Order Service
router.post('/orders', (req, res) => orderController.placeOrder(req, res));

// Notification Routes
router.post('/send', rateLimiter, (req, res) => notificationController.send(req, res));

// Preference Routes
router.post('/preferences', (req, res) => preferencesController.register(req, res));
router.get('/preferences/:id', (req, res) => preferencesController.getPreferences(req, res));
router.patch('/preferences/:id', (req, res) => preferencesController.updatePreferences(req, res));

export default router;
