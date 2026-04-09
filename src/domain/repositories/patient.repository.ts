import type { Patient } from '../entities';

export interface IPatientRepository {
    getAll(): Promise<Patient[]>;
    getById(id: string): Promise<Patient | null>;
    create(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient>;
    update(id: string, patient: Partial<Patient>): Promise<Patient>;
    delete(id: string): Promise<void>;
    search(filters: { name?: string; phone?: string; medication?: string }): Promise<Patient[]>;
}
