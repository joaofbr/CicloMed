import type { PriorityPatient } from '../../../application';
import { mapApiStatusToDomain } from '../../../domain';
import { StatusBadge } from '../common';
import { formatDate, daysFromNow, parseApiDate } from '../../../shared/utils';
import { ChevronRight } from 'lucide-react';

const apiStatusMap: Record<'OnTime' | 'ReminderSoon' | 'Late', number> = {
    OnTime: 0,
    ReminderSoon: 1,
    Late: 2,
};

interface UrgentPatientListProps {
    patients: PriorityPatient[];
    onPatientClick?: (patient: PriorityPatient) => void;
}

export function UrgentPatientList({ patients, onPatientClick }: UrgentPatientListProps) {
    if (patients.length === 0) {
        return (
            <div className="p-6 text-center">
                <p className="text-slate-600 text-sm">Nenhum paciente com avisos pendentes</p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-slate-200">
            {patients.map((patient) => {
                const status = mapApiStatusToDomain(apiStatusMap[patient.status]);

                return (
                    <button
                        key={patient.id}
                        onClick={() => onPatientClick?.(patient)}
                        className="w-full text-left p-4 hover:bg-slate-50 transition-colors group"
                    >
                        <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                                <p className="font-medium text-slate-900 group-hover:text-blue-600 transition-colors">
                                    {patient.patientName}
                                </p>
                                <p className="text-sm text-slate-600 mt-1">{patient.medicationName}</p>
                                <p className="text-xs text-slate-500 mt-2">
                                    Retirada: <span className="font-medium">{formatDate(parseApiDate(patient.withdrawalDate))}</span>
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="text-right">
                                    <StatusBadge status={status} size="sm" />
                                    <p className="text-xs text-slate-500 mt-2">{daysFromNow(parseApiDate(patient.withdrawalDate))}</p>
                                </div>
                                <ChevronRight className="text-slate-400 group-hover:text-slate-600 transition-colors flex-shrink-0" />
                            </div>
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
