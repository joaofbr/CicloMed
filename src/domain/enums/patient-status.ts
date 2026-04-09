export const PatientStatus = {
    PENDING: 'pending',
    REMINDER: 'reminder',
    OVERDUE: 'overdue',
} as const;

export type PatientStatus = (typeof PatientStatus)[keyof typeof PatientStatus];

export const PatientStatusLabels: Record<PatientStatus, string> = {
    pending: 'Em dia',
    reminder: 'Aviso próximo',
    overdue: 'Atrasado',
};

export const PatientStatusColors: Record<PatientStatus, string> = {
    pending: 'bg-green-50 text-green-700 border-green-200',
    reminder: 'bg-amber-50 text-amber-700 border-amber-200',
    overdue: 'bg-red-50 text-red-700 border-red-200',
};

export const PatientStatusBgColors: Record<PatientStatus, string> = {
    pending: 'bg-green-100',
    reminder: 'bg-amber-100',
    overdue: 'bg-red-100',
};

export function mapApiStatusToDomain(apiStatus: number): PatientStatus {
    switch (apiStatus) {
        case 0:
            return PatientStatus.PENDING;
        case 1:
            return PatientStatus.REMINDER;
        case 2:
            return PatientStatus.OVERDUE;
        default:
            return PatientStatus.PENDING;
    }
}

export function mapDomainStatusToApi(domainStatus: PatientStatus): 0 | 1 | 2 {
    switch (domainStatus) {
        case PatientStatus.PENDING:
            return 0;
        case PatientStatus.REMINDER:
            return 1;
        case PatientStatus.OVERDUE:
            return 2;
        default:
            return 0;
    }
}
