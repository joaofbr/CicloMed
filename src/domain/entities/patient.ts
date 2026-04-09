import { PatientStatus } from '../enums';

export interface Patient {
    id: string;
    name: string;
    phone: string;
    medication: string;
    medicationId?: string;
    actualWithdrawalDate: Date;
    withdrawalDate: Date;
    reminderDate?: Date;
    status?: PatientStatus;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface PatientWithStatus extends Patient {
    status: PatientStatus;
    reminderDate: Date;
}
