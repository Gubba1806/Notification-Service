import { Request, Response } from 'express';
import { preferencesService } from './preferences.service';

export class PreferencesController {
    async register(req: Request, res: Response) {
        try {
            const { id, email, phoneNumber, fcmToken } = req.body;
            const user = await preferencesService.createUser(id, email, phoneNumber, fcmToken);
            return res.status(201).json(user);
        } catch (error) {
            return res.status(500).json({ error: 'Failed to create user' });
        }
    }

    async getPreferences(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const user = await preferencesService.getUser(id);
            if (!user) return res.status(404).json({ error: 'User not found' });
            return res.json(user);
        } catch (error) {
            return res.status(500).json({ error: 'Failed to fetch preferences' });
        }
    }

    async updatePreferences(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { preferences } = req.body;
            const user = await preferencesService.updatePreferences(id, preferences);
            return res.json(user);
        } catch (error) {
            return res.status(500).json({ error: 'Failed to update preferences' });
        }
    }
}

export const preferencesController = new PreferencesController();
