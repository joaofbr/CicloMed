import type { DashboardSummaryDTO } from '../../application/dtos';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7039/api';

export class DashboardRepositoryHttp {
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
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Erro de conexão com a API');
        }
    }

    async getSummary(): Promise<DashboardSummaryDTO> {
        let data: DashboardApiResponse | DashboardSummaryLegacyApiResponse;

        try {
            data = await this.fetchWithErrorHandling<DashboardApiResponse>('/dashboard');
        } catch (error) {
            if (error instanceof Error && error.message.includes('404')) {
                data = await this.fetchWithErrorHandling<DashboardSummaryLegacyApiResponse>('/dashboard/summary');
            } else {
                throw error;
            }
        }

        return {
            totalPatients: data.totalPatients,
            patientsWithUpcomingReminder: 'totalActiveTreatments' in data ? data.totalActiveTreatments : data.reminderSoonCount || 0,
            overduePatients: 'totalActiveMedications' in data ? data.totalActiveMedications : data.lateCount || 0,
            patientsToNotifyToday: 'averageWithdrawalDays' in data ? data.averageWithdrawalDays : data.todayRemindersCount || 0,
            patientsPendingWithdrawal: 'priorityPatients' in data
                ? data.priorityPatients.map((p) => ({
                    ...p,
                    phoneNumber: p.phoneNumber ?? '',
                    notificationStatus: p.notificationStatus ?? 'none',
                }))
                : [],
        };
    }
}

interface DashboardApiResponse {
    totalPatients: number;
    totalActiveTreatments: number;
    totalActiveMedications: number;
    averageWithdrawalDays: number;
    priorityPatients: PriorityPatientApiResponse[];
}

interface DashboardSummaryLegacyApiResponse {
    totalPatients: number;
    reminderSoonCount: number;
    lateCount: number;
    todayRemindersCount: number;
    priorityPatients: PriorityPatientApiResponse[];
}

interface PriorityPatientApiResponse {
    id: string;
    patientName: string;
    medicationName: string;
    phoneNumber: string;
    withdrawalDate: string;
    status: 'OnTime' | 'ReminderSoon' | 'Late';
    notificationStatus?: 'none' | 'sent' | 'failed';
    notificationSentAt?: string;
}
