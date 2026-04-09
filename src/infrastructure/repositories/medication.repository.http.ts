import type { Medication, IMedicationRepository } from '../../domain';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7039/api';

export class MedicationRepositoryHttp implements IMedicationRepository {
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

            if (response.status === 204) {
                return {} as T;
            }

            const contentType = response.headers.get('content-type');
            const responseData = contentType?.includes('application/json')
                ? await response.json()
                : await response.text();

            if (!response.ok) {
                throw new Error(
                    `API Error ${response.status}: ${typeof responseData === 'object' && responseData?.message
                        ? responseData.message
                        : response.statusText
                    }`
                );
            }

            return responseData;
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Erro de conexão com a API');
        }
    }

    async getAll(): Promise<Medication[]> {
        return this.fetchWithErrorHandling<Medication[]>('/medications');
    }

    async getById(id: string): Promise<Medication | null> {
        const medications = await this.getAll();
        return medications.find((med) => med.id === id) ?? null;
    }

    async create(data: { name: string; description?: string; cycleDays?: number }): Promise<Medication> {
        return this.fetchWithErrorHandling<Medication>('/medications', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    async update(id: string, data: { name?: string; description?: string; cycleDays?: number }): Promise<Medication> {
        return this.fetchWithErrorHandling<Medication>(`/medications/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    async delete(id: string): Promise<void> {
        await this.fetchWithErrorHandling(`/medications/${id}`, { method: 'DELETE' });
    }
}
