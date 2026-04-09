export interface CreateMedicationDTO {
    name: string;
    description?: string;
    cycleDays?: number;
}

export interface UpdateMedicationDTO {
    name?: string;
    description?: string;
    cycleDays?: number;
}

export interface MedicationResponseDTO {
    id: string;
    name: string;
    description?: string;
    cycleDays?: number;
    isActive: boolean;
    createdAt?: string; // ISO string
    updatedAt?: string; // ISO string
}

export interface MedicationListResponseDTO {
    id: string;
    name: string;
    description?: string;
    cycleDays?: number;
    isActive: boolean;
}
