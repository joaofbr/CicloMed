import type { INotificationRepository, SendResult } from '../../domain';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7039/api';

export class NotificationRepositoryHttp implements INotificationRepository {
    private async fetchWithErrorHandling<T>(url: string, options?: RequestInit): Promise<T> {
        try {
            const response = await fetch(`${API_BASE_URL}${url}`, {
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    ...options?.headers,
                },
                ...options,
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(
                    `API Error ${response.status}: ${errorData.message || response.statusText}`
                );
            }

            return await response.json();
        } catch (error) {
            if (error instanceof Error) throw error;
            throw new Error('Erro de conexão com a API');
        }
    }

    async sendToPatient(patientId: string): Promise<SendResult> {
        return this.fetchWithErrorHandling<SendResult>(`/notifications/send/${patientId}`, {
            method: 'POST',
        });
    }

    async sendToAll(patientIds: string[]): Promise<{ sent: number; failed: number; results: SendResult[] }> {
        return this.fetchWithErrorHandling('/notifications/send-all', {
            method: 'POST',
            body: JSON.stringify({ patientIds }),
        });
    }
}
