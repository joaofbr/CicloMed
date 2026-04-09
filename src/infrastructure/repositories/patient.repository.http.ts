import type { Patient, IPatientRepository } from '../../domain';
import { mapApiStatusToDomain } from '../../domain';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'https://localhost:7039/api';

export class PatientRepositoryHttp implements IPatientRepository {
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

            if (!response.ok) {
                if (response.status === 404) {
                    return null as any;
                }

                const errorData = await response.json().catch(() => null);
                const validationMessage =
                    errorData?.errors && typeof errorData.errors === 'object'
                        ? Object.values(errorData.errors)
                            .flat()
                            .find((message): message is string => typeof message === 'string' && message.trim().length > 0)
                        : undefined;

                const errorMessage =
                    validationMessage ||
                    errorData?.message ||
                    errorData?.title ||
                    response.statusText ||
                    `Erro na API (${response.status})`;

                const error = new Error(errorMessage) as Error & { data?: unknown; status?: number };
                error.data = errorData;
                error.status = response.status;

                throw error;
            }

            return await response.json();
        } catch (error) {
            if (error instanceof Error) {
                throw error;
            }
            throw new Error('Erro de conexão com a API');
        }
    }

    async getAll(): Promise<Patient[]> {
        const data = await this.fetchWithErrorHandling<PatientApiResponse[]>('/patients');

        if (!Array.isArray(data)) {
            throw new Error('Resposta inesperada da API: esperado array em /patients');
        }

        return data.map((patient) => this.mapApiPatientToDomain(patient));
    }

    async getById(id: string): Promise<Patient | null> {
        return await this.fetchWithErrorHandling<PatientApiResponse>(`/patients/${id}`)
            .then((data) => data ? this.mapApiPatientToDomain(data) : null);
    }

    async create(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> {
        const medicationId = patient.medicationId ?? await this.getMedicationIdFromName(patient.medication);

        const data = await this.fetchWithErrorHandling<PatientApiResponse>('/patients', {
            method: 'POST',
            body: JSON.stringify({
                fullName: patient.name,
                phoneNumber: patient.phone,
                medicationId,
                withdrawalDate: patient.withdrawalDate.toISOString(),
            }),
        });

        return this.mapApiPatientToDomain(data);
    }

    async update(id: string, patient: Partial<Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Patient> {
        const updateData: Record<string, unknown> = {
            fullName: patient.name,
            phoneNumber: patient.phone,
            actualWithdrawalDate: patient.actualWithdrawalDate?.toISOString(),
            withdrawalDate: patient.withdrawalDate?.toISOString(),
        };

        if (patient.medicationId || patient.medication) {
            updateData.medicationId = patient.medicationId ?? await this.getMedicationIdFromName(patient.medication!);
        }

        Object.keys(updateData).forEach((key) => updateData[key] === undefined && delete updateData[key]);

        const data = await this.fetchWithErrorHandling<PatientApiResponse>(`/patients/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData),
        });

        return this.mapApiPatientToDomain(data);
    }

    async delete(id: string): Promise<void> {
        await this.fetchWithErrorHandling(`/patients/${id}`, { method: 'DELETE' });
    }

    async search(filters: { name?: string; phone?: string; medication?: string }): Promise<Patient[]> {
        const params = new URLSearchParams();
        if (filters.name) params.append('name', filters.name);
        if (filters.phone) params.append('phone', filters.phone);
        if (filters.medication) params.append('medication', filters.medication);

        const queryString = params.toString();
        const data = await this.fetchWithErrorHandling<PatientApiResponse[]>(
            `/patients${queryString ? `?${queryString}` : ''}`
        );
        return data.map((patient) => this.mapApiPatientToDomain(patient));
    }

    private mapApiPatientToDomain(apiPatient: PatientApiResponse): Patient {
        const apiStatusNumeric =
            typeof apiPatient.status === 'number'
                ? apiPatient.status
                : { OnTime: 0, ReminderSoon: 1, Late: 2 }[apiPatient.status] ?? 0;

        return {
            id: apiPatient.id,
            name: apiPatient.fullName,
            phone: apiPatient.phoneNumber,
            medication: apiPatient.medicationName,
            medicationId: apiPatient.medicationId,
            actualWithdrawalDate: new Date(apiPatient.actualWithdrawalDate),
            withdrawalDate: new Date(apiPatient.nextWithdrawalDate ?? apiPatient.withdrawalDate ?? apiPatient.actualWithdrawalDate),
            reminderDate: apiPatient.reminderDate ? new Date(apiPatient.reminderDate) : undefined,
            status: mapApiStatusToDomain(apiStatusNumeric),
        };
    }

    private medicationCache = new Map<string, string>();

    private async getMedicationIdFromName(medicationName: string): Promise<string> {
        if (this.medicationCache.has(medicationName)) {
            return this.medicationCache.get(medicationName)!;
        }

        const medications = await this.fetchWithErrorHandling<{ id: string; name: string }[]>('/medications');

        const byId = medications.find((m) => m.id === medicationName);
        if (byId) {
            this.medicationCache.set(medicationName, byId.id);
            return byId.id;
        }

        const byName = medications.find((m) => m.name.toLowerCase() === medicationName.toLowerCase());
        if (byName) {
            this.medicationCache.set(medicationName, byName.id);
            return byName.id;
        }

        throw new Error(`Medicamento não encontrado: ${medicationName}`);
    }
}

interface PatientApiResponse {
    id: string;
    fullName: string;
    phoneNumber: string;
    medicationId?: string;
    medicationName: string;
    actualWithdrawalDate: string;
    nextWithdrawalDate?: string;
    withdrawalDate?: string;
    reminderDate?: string;
    status: 'OnTime' | 'ReminderSoon' | 'Late' | 0 | 1 | 2;
}
