import type { Medication } from '../entities';

export interface IMedicationRepository {
    getAll(): Promise<Medication[]>;
    getById(id: string): Promise<Medication | null>;
    create(data: { name: string; description?: string; cycleDays?: number }): Promise<Medication>;
    update(id: string, data: { name?: string; description?: string; cycleDays?: number }): Promise<Medication>;
    delete(id: string): Promise<void>;
}
