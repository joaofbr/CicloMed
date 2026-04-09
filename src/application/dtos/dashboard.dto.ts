export interface DashboardSummaryDTO {
    totalPatients: number;
    patientsWithUpcomingReminder: number;
    overduePatients: number;
    patientsToNotifyToday: number;
    patientsPendingWithdrawal: PriorityPatient[];
}

export interface PriorityPatient {
    id: string;
    patientName: string;
    medicationName: string;
    withdrawalDate: string; // ISO string
    phoneNumber: string;
    status: 'OnTime' | 'ReminderSoon' | 'Late';
    notificationStatus: 'none' | 'sent' | 'failed';
    notificationSentAt?: string; // ISO string
}
