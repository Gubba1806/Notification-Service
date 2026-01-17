export interface NotificationRequest {
    channel: 'email' | 'sms' | 'push';
    to: string;
    subject?: string;
    body: string;
    userId?: string; // Optional if we want to check prefs
    metadata?: Record<string, any>;
}
