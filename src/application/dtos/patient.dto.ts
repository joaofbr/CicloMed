export interface CreatePatientDTO {
    fullName: string;
    phoneNumber: string;
    medicationId: string;
    actualWithdrawalDate: string; // ISO string - retirada de hoje
    withdrawalDate: string; // ISO string - próxima retirada
}

export interface UpdatePatientDTO {
    fullName?: string;
    phoneNumber?: string;
    medicationId?: string;
    actualWithdrawalDate?: string; // ISO string
    withdrawalDate?: string; // ISO string - próxima retirada
}

export interface PatientResponseDTO {
    id: string;
    fullName: string;
    phoneNumber: string;
    medicationId: string;
    medicationName: string;
    actualWithdrawalDate: string; // ISO string
    nextWithdrawalDate: string; // ISO string
    reminderDate: string; // ISO string
    status: 0 | 1 | 2;
}

export interface PatientListResponseDTO {
    id: string;
    fullName: string;
    phoneNumber: string;
    medicationId: string;
    medicationName: string;
    actualWithdrawalDate: string; // ISO string
    nextWithdrawalDate: string; // ISO string
    reminderDate: string; // ISO string
    status: 0 | 1 | 2;
}
