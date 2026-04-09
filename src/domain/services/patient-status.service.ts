import type { Patient, PatientWithStatus } from '../entities';
import type { PatientStatus } from '../enums';

/**
 * Calcula a data do aviso (3 dias antes da data de retirada)
 */
export function calculateReminderDate(withdrawalDate: Date): Date {
    const reminderDate = new Date(withdrawalDate);
    reminderDate.setDate(reminderDate.getDate() - 3);
    return reminderDate;
}

/**
 * Calcula o status do paciente baseado na data atual
 */
export function calculatePatientStatus(
    withdrawalDate: Date,
    today: Date = new Date()
): PatientStatus {
    const reminderDate = calculateReminderDate(withdrawalDate);

    const normalizedToday = new Date(today);
    normalizedToday.setHours(0, 0, 0, 0);

    const normalizedReminderDate = new Date(reminderDate);
    normalizedReminderDate.setHours(0, 0, 0, 0);

    if (normalizedToday < normalizedReminderDate) {
        return 'pending';
    }

    if (normalizedToday.getTime() === normalizedReminderDate.getTime()) {
        return 'reminder';
    }

    return 'overdue';
}

/**
 * Enriquece um paciente com status e data de aviso calculados
 */
export function enrichPatientWithStatus(
    patient: Patient,
    today?: Date
): PatientWithStatus {
    const reminderDate = calculateReminderDate(patient.withdrawalDate);
    const status = calculatePatientStatus(patient.withdrawalDate, today);

    return {
        ...patient,
        reminderDate,
        status,
    };
}

/**
 * Calcula quantos dias desde a data da retirada
 */
export function daysUntilWithdrawal(withdrawalDate: Date, today: Date = new Date()): number {
    const normalizedToday = new Date(today);
    normalizedToday.setHours(0, 0, 0, 0);

    const normalizedWithdrawalDate = new Date(withdrawalDate);
    normalizedWithdrawalDate.setHours(0, 0, 0, 0);

    const diffTime = normalizedWithdrawalDate.getTime() - normalizedToday.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
}

/**
 * Verifica se um paciente está vencido
 */
export function isPatientOverdue(withdrawalDate: Date, today: Date = new Date()): boolean {
    const days = daysUntilWithdrawal(withdrawalDate, today);
    return days < 0;
}
