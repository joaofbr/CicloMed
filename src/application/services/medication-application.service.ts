import type { IMedicationRepository } from '../../domain';
import type { MedicationResponseDTO, MedicationListResponseDTO, CreateMedicationDTO, UpdateMedicationDTO } from '../dtos';
import type { Medication } from '../../domain';

export class MedicationApplicationService {
    constructor(private medicationRepository: IMedicationRepository) {}

    async getAllMedications(): Promise<MedicationListResponseDTO[]> {
        const medications = await this.medicationRepository.getAll();
        return medications.map((m) => this.toListDTO(m));
    }

    async getMedicationById(id: string): Promise<MedicationResponseDTO | null> {
        const medication = await this.medicationRepository.getById(id);
        if (!medication) return null;
        return this.toResponseDTO(medication);
    }

    async createMedication(data: CreateMedicationDTO): Promise<MedicationResponseDTO> {
        const created = await this.medicationRepository.create({
            name: data.name,
            description: data.description,
            cycleDays: data.cycleDays,
        });
        return this.toResponseDTO(created);
    }

    async updateMedication(id: string, data: UpdateMedicationDTO): Promise<MedicationResponseDTO> {
        const updateData: { name?: string; description?: string; cycleDays?: number } = {};
        if (data.name) updateData.name = data.name;
        if (data.description !== undefined) updateData.description = data.description;
        if (data.cycleDays !== undefined) updateData.cycleDays = data.cycleDays;

        const updated = await this.medicationRepository.update(id, updateData);
        return this.toResponseDTO(updated);
    }

    async deleteMedication(id: string): Promise<void> {
        await this.medicationRepository.delete(id);
    }

    private toResponseDTO(medication: Medication): MedicationResponseDTO {
        return {
            id: medication.id,
            name: medication.name,
            description: medication.description,
            cycleDays: medication.cycleDays,
            isActive: medication.isActive,
            createdAt: medication.createdAt,
            updatedAt: medication.updatedAt,
        };
    }

    private toListDTO(medication: Medication): MedicationListResponseDTO {
        return {
            id: medication.id,
            name: medication.name,
            description: medication.description,
            cycleDays: medication.cycleDays,
            isActive: medication.isActive,
        };
    }
}
