import type { IPatientRepository, IMedicationRepository } from '../../domain';
import { calculateReminderDate, mapDomainStatusToApi } from '../../domain';
import type { PatientResponseDTO, PatientListResponseDTO } from '../dtos';
import type { Patient } from '../../domain/entities';

export class PatientApplicationService {
    constructor(
        private patientRepository: IPatientRepository,
        private medicationRepository: IMedicationRepository
    ) {}

    private normalizePhone(phone: string): string {
        return phone.replace(/\D/g, '');
    }

    async getAllPatients(): Promise<PatientListResponseDTO[]> {
        const patients = await this.patientRepository.getAll();
        return patients.map((patient) => this.toListDTO(patient));
    }

    async getPatientById(id: string): Promise<PatientResponseDTO | null> {
        const patient = await this.patientRepository.getById(id);
        if (!patient) return null;
        return this.toResponseDTO(patient);
    }

    private async resolveMedicationName(medicationId: string): Promise<string> {
        const medications = await this.medicationRepository.getAll();
        const medication = medications.find((m) => m.id === medicationId);
        if (!medication) {
            throw new Error('Medicamento não encontrado');
        }
        return medication.name;
    }

    async createPatient(data: {
        name: string;
        phone: string;
        medicationId: string;
        actualWithdrawalDate: Date;
        withdrawalDate: Date;
    }): Promise<PatientResponseDTO> {
        const medicationName = await this.resolveMedicationName(data.medicationId);

        const created = await this.patientRepository.create({
            name: data.name,
            phone: this.normalizePhone(data.phone),
            medication: medicationName,
            medicationId: data.medicationId,
            actualWithdrawalDate: data.actualWithdrawalDate,
            withdrawalDate: data.withdrawalDate,
        });

        return this.toResponseDTO(created);
    }

    async updatePatient(
        id: string,
        data: {
            name: string;
            phone: string;
            medicationId: string;
            actualWithdrawalDate?: Date;
            withdrawalDate?: Date;
        }
    ): Promise<PatientResponseDTO> {
        const medicationName = await this.resolveMedicationName(data.medicationId);

        const updated = await this.patientRepository.update(id, {
            name: data.name,
            phone: this.normalizePhone(data.phone),
            medication: medicationName,
            medicationId: data.medicationId,
            ...(data.actualWithdrawalDate && { actualWithdrawalDate: data.actualWithdrawalDate }),
            ...(data.withdrawalDate && { withdrawalDate: data.withdrawalDate }),
        });
        return this.toResponseDTO(updated);
    }

    async deletePatient(id: string): Promise<void> {
        await this.patientRepository.delete(id);
    }

    async searchPatients(filters: { name?: string; phone?: string; medication?: string }): Promise<PatientListResponseDTO[]> {
        const patients = await this.patientRepository.search(filters);
        return patients.map((patient) => this.toListDTO(patient));
    }

    private toResponseDTO(patient: Patient): PatientResponseDTO {
        return {
            id: patient.id,
            fullName: patient.name,
            phoneNumber: patient.phone,
            medicationId: patient.medicationId ?? '',
            medicationName: patient.medication,
            actualWithdrawalDate: patient.actualWithdrawalDate.toISOString(),
            nextWithdrawalDate: patient.withdrawalDate.toISOString(),
            reminderDate: (patient.reminderDate ?? calculateReminderDate(patient.withdrawalDate)).toISOString(),
            status: mapDomainStatusToApi(patient.status ?? 'pending'),
        };
    }

    private toListDTO(patient: Patient): PatientListResponseDTO {
        return {
            id: patient.id,
            fullName: patient.name,
            phoneNumber: patient.phone,
            medicationId: patient.medicationId ?? '',
            medicationName: patient.medication,
            actualWithdrawalDate: patient.actualWithdrawalDate.toISOString(),
            nextWithdrawalDate: patient.withdrawalDate.toISOString(),
            reminderDate: (patient.reminderDate ?? calculateReminderDate(patient.withdrawalDate)).toISOString(),
            status: mapDomainStatusToApi(patient.status ?? 'pending'),
        };
    }
}
