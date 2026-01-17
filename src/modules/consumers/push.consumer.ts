import * as admin from 'firebase-admin';
import { config } from '../../config/config';
import { kafkaService } from '../../infrastructure/kafka/kafka.service';
import serviceAccount from '../../../service-account.json';

export class PushConsumer {
    constructor() {
        try {
            // Only initialize if not already initialized
            if (!admin.apps.length) {
                // Uncomment when service account is available
                const params = {
                    type: serviceAccount.type,
                    projectId: serviceAccount.project_id,
                    privateKeyId: serviceAccount.private_key_id,
                    privateKey: serviceAccount.private_key,
                    clientEmail: serviceAccount.client_email,
                    clientId: serviceAccount.client_id,
                    authUri: serviceAccount.auth_uri,
                    tokenUri: serviceAccount.token_uri,
                    authProviderX509CertUrl: serviceAccount.auth_provider_x509_cert_url,
                    clientX509CertUrl: serviceAccount.client_x509_cert_url,
                };

                admin.initializeApp({
                    credential: admin.credential.cert(params),
                });
            }
        } catch (e) {
            console.warn('Firebase setup failed (Credentials missing?), Push notifications will fail.');
        }
    }

    async start() {
        await kafkaService.subscribe('notification-group-push', ['notification.push'], async (payload) => {
            try {
                const message = JSON.parse(payload.message.value?.toString() || '{}');
                console.log('Processing Push Notification:', message);

                await admin.messaging().send({
                    token: message.to, // User FCM Token
                    notification: {
                        title: message.subject,
                        body: message.body,
                    },
                });

                console.log('Push notification sent successfully (Stubbed)');
            } catch (error) {
                console.error('Failed to send Push Notification:', error);
            }
        });
    }
}

export const pushConsumer = new PushConsumer();
