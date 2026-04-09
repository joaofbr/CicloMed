export interface SendResult {
    success: boolean;
    patientId: string;
    error?: string;
}

export interface INotificationRepository {
    sendToPatient(patientId: string): Promise<SendResult>;
    sendToAll(patientIds: string[]): Promise<{ sent: number; failed: number; results: SendResult[] }>;
}
