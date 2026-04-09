import { PatientListResponseDTO } from '../../../application';
import { formatDate, formatPhone, daysFromNow } from '../../../shared/utils';
import { StatusBadge } from '../common';
import { Trash2, Edit2, ClipboardList } from 'lucide-react';

interface PatientTableProps {
    patients: PatientListResponseDTO[];
    onEdit?: (patient: PatientListResponseDTO) => void;
    onDelete?: (patientId: string) => void;
    onRegisterWithdrawal?: (patient: PatientListResponseDTO) => void;
    isLoading?: boolean;
}

const statusVariantMap = {
    0: 'pending',
    1: 'reminder',
    2: 'overdue',
} as const;

const statusLabelMap = {
    0: 'Em dia',
    1: 'Avisar em breve',
    2: 'Atrasado',
} as const;

export function PatientTable({
    patients,
    onEdit,
    onDelete,
    onRegisterWithdrawal,
    isLoading,
}: PatientTableProps) {
    if (isLoading) {
        return (
            <div className="rounded-lg border border-slate-200 p-8 text-center">
                <p className="text-slate-600">Carregando pacientes...</p>
            </div>
        );
    }

    if (patients.length === 0) {
        return (
            <div className="rounded-lg border border-slate-200 p-8 text-center">
                <p className="text-slate-600">Nenhum paciente encontrado</p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-lg border border-slate-200">
            <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Nome</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Telefone</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Medicamento</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Retirada atual</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Próxima retirada</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Aviso</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Status</th>
                        <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {patients.map((patient) => (
                        <tr key={patient.id} className="border-b border-slate-200 hover:bg-slate-50">
                            <td className="px-6 py-4 text-sm text-slate-900 font-medium">{patient.fullName}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                <a
                                    href={`tel:${patient.phoneNumber}`}
                                    className="hover:text-blue-600 transition-colors"
                                >
                                    {formatPhone(patient.phoneNumber)}
                                </a>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">{patient.medicationName}</td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                {formatDate(new Date(patient.actualWithdrawalDate))}
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                <div className="flex flex-col">
                                    <span>{formatDate(new Date(patient.nextWithdrawalDate))}</span>
                                    <span className="text-xs text-slate-500">{daysFromNow(new Date(patient.nextWithdrawalDate))}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                                {formatDate(new Date(patient.reminderDate))}
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex flex-col gap-1">
                                    <StatusBadge status={statusVariantMap[patient.status]} size="sm" />
                                    <span className="text-xs text-slate-500">{statusLabelMap[patient.status]}</span>
                                </div>
                            </td>
                            <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                    {onRegisterWithdrawal && (
                                        <button
                                            onClick={() => onRegisterWithdrawal(patient)}
                                            className="p-1.5 text-slate-500 hover:text-green-600 transition-colors"
                                            aria-label="Registrar retirada"
                                            title="Registrar retirada"
                                        >
                                            <ClipboardList size={18} />
                                        </button>
                                    )}
                                    {onEdit && (
                                        <button
                                            onClick={() => onEdit(patient)}
                                            className="p-1.5 text-slate-500 hover:text-blue-600 transition-colors"
                                            aria-label="Editar"
                                        >
                                            <Edit2 size={18} />
                                        </button>
                                    )}
                                    {onDelete && (
                                        <button
                                            onClick={() => onDelete(patient.id)}
                                            className="p-1.5 text-slate-500 hover:text-red-600 transition-colors"
                                            aria-label="Deletar"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
