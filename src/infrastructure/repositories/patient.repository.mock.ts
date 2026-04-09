import type { Patient, IPatientRepository } from '../../domain';
import { MOCK_PATIENTS } from '../mocks';

const generateId = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

export class PatientRepositoryMock implements IPatientRepository {
    private patients: Patient[] = [...MOCK_PATIENTS];

    async getAll(): Promise<Patient[]> {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve([...this.patients].sort((a, b) => {
                    return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
                }));
            }, 300);
        });
    }

    async getById(id: string): Promise<Patient | null> {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(this.patients.find((p) => p.id === id) || null);
            }, 200);
        });
    }

    async create(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> {
        return new Promise((resolve) => {
            setTimeout(() => {
                const newPatient: Patient = {
                    ...patient,
                    id: generateId(),
                    createdAt: new Date(),
                    updatedAt: new Date(),
                };
                this.patients.push(newPatient);
                resolve(newPatient);
            }, 300);
        });
    }

    async update(id: string, patientData: Partial<Patient>): Promise<Patient> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = this.patients.findIndex((p) => p.id === id);
                if (index === -1) {
                    reject(new Error(`Patient with id ${id} not found`));
                    return;
                }

                const updated: Patient = {
                    ...this.patients[index],
                    ...patientData,
                    id: this.patients[index].id,
                    createdAt: this.patients[index].createdAt,
                    updatedAt: new Date(),
                };

                this.patients[index] = updated;
                resolve(updated);
            }, 300);
        });
    }

    async delete(id: string): Promise<void> {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                const index = this.patients.findIndex((p) => p.id === id);
                if (index === -1) {
                    reject(new Error(`Patient with id ${id} not found`));
                    return;
                }
                this.patients.splice(index, 1);
                resolve();
            }, 300);
        });
    }

    async search(filters: { name?: string; phone?: string; medication?: string }): Promise<Patient[]> {
        return new Promise((resolve) => {
            setTimeout(() => {
                let filtered = [...this.patients];

                if (filters.name) {
                    filtered = filtered.filter(p =>
                        p.name.toLowerCase().includes(filters.name!.toLowerCase())
                    );
                }

                if (filters.phone) {
                    filtered = filtered.filter(p =>
                        p.phone.toLowerCase().includes(filters.phone!.toLowerCase())
                    );
                }

                if (filters.medication) {
                    filtered = filtered.filter(p =>
                        p.medication.toLowerCase().includes(filters.medication!.toLowerCase())
                    );
                }

                resolve(filtered);
            }, 200);
        });
    }
}
