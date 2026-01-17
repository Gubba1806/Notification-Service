import { PreferencesDataSource } from '../../db/data-source';
import { User, UserPreferences } from './user.entity';

export class PreferencesService {
    private userRepository = PreferencesDataSource.getRepository(User);

    async createUser(id: string, email: string, phoneNumber?: string, fcmToken?: string) {
        const user = this.userRepository.create({ id, email, phoneNumber, fcmToken });
        return await this.userRepository.save(user);
    }

    async getUser(id: string) {
        return await this.userRepository.findOneBy({ id });
    }

    async updatePreferences(id: string, preferences: Partial<UserPreferences>) {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) throw new Error('User not found');

        user.preferences = { ...user.preferences, ...preferences };
        return await this.userRepository.save(user);
    }

    async updateFcmToken(id: string, token: string) {
        const user = await this.userRepository.findOneBy({ id });
        if (!user) throw new Error('User not found');
        user.fcmToken = token;
        return await this.userRepository.save(user);
    }
}

export const preferencesService = new PreferencesService();
