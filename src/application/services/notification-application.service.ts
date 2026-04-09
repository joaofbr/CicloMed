import type { INotificationRepository, SendResult } from '../../domain';

export class NotificationApplicationService {
    constructor(private notificationRepository: INotificationRepository) {}

    async sendToPatient(patientId: string): Promise<SendResult> {
        return this.notificationRepository.sendToPatient(patientId);
    }

    async sendToAll(patientIds: string[]): Promise<{ sent: number; failed: number; results: SendResult[] }> {
        return this.notificationRepository.sendToAll(patientIds);
    }
}
