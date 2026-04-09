import { useState } from 'react';
import { Send, CheckCircle2, XCircle, Bell, Clock } from 'lucide-react';
import type { PriorityPatient } from '../../../application/dtos';
import { Button } from '../common';
import { formatDate, parseApiDate } from '../../../shared/utils';

interface NotificationPanelProps {
    patients: PriorityPatient[];
    onSendToPatient: (patientId: string) => Promise<void>;
    onSendToAll: (patientIds: string[]) => Promise<void>;
}

export function NotificationPanel({ patients, onSendToPatient, onSendToAll }: NotificationPanelProps) {
    const [sendingIds, setSendingIds] = useState<Set<string>>(new Set());
    const [isSendingAll, setIsSendingAll] = useState(false);

    const toNotify = patients.filter((p) => p.status === 'ReminderSoon' && p.notificationStatus === 'none');
    const notified = patients.filter((p) => p.notificationStatus === 'sent');
    const failed = patients.filter((p) => p.notificationStatus === 'failed');
    const overdue = patients.filter((p) => p.status === 'Late');

    const handleSendOne = async (patientId: string) => {
        setSendingIds((prev) => new Set(prev).add(patientId));
        try {
            await onSendToPatient(patientId);
        } finally {
            setSendingIds((prev) => {
                const next = new Set(prev);
                next.delete(patientId);
                return next;
            });
        }
    };

    const handleSendAll = async () => {
        if (toNotify.length === 0) return;
        setIsSendingAll(true);
        try {
            await onSendToAll(toNotify.map((p) => p.id));
        } finally {
            setIsSendingAll(false);
        }
    };

    return (
        <div className="space-y-6">
            {/* Seção: Avisar Hoje */}
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Bell size={20} className="text-amber-500" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">Avisar Hoje</h2>
                            <p className="text-sm text-slate-500">
                                {toNotify.length === 0
                                    ? 'Nenhum paciente para notificar'
                                    : `${toNotify.length} paciente${toNotify.length > 1 ? 's' : ''} aguardando aviso`}
                            </p>
                        </div>
                    </div>
                    {toNotify.length > 0 && (
                        <Button
                            onClick={handleSendAll}
                            isLoading={isSendingAll}
                            className="flex items-center gap-2"
                        >
                            <Send size={16} />
                            Enviar para Todos
                        </Button>
                    )}
                </div>

                {toNotify.length === 0 ? (
                    <div className="p-8 text-center">
                        <CheckCircle2 size={32} className="text-green-400 mx-auto mb-2" />
                        <p className="text-sm text-slate-500">Todos os avisos foram enviados</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {toNotify.map((patient) => (
                            <li key={patient.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">{patient.patientName}</p>
                                    <p className="text-xs text-slate-500">
                                        {patient.medicationName} · Retirada: {formatDate(parseApiDate(patient.withdrawalDate))}
                                    </p>
                                    <p className="text-xs text-slate-400">{patient.phoneNumber}</p>
                                </div>
                                <Button
                                    variant="secondary"
                                    onClick={() => handleSendOne(patient.id)}
                                    isLoading={sendingIds.has(patient.id)}
                                    className="flex items-center gap-2 text-sm"
                                >
                                    <Send size={14} />
                                    Enviar Aviso
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {/* Seção: Já Notificados */}
            {(notified.length > 0 || failed.length > 0) && (
                <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                    <div className="p-6 border-b border-slate-200 flex items-center gap-3">
                        <CheckCircle2 size={20} className="text-green-500" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">Notificados Hoje</h2>
                            <p className="text-sm text-slate-500">
                                {notified.length} enviado{notified.length !== 1 ? 's' : ''}
                                {failed.length > 0 && ` · ${failed.length} com falha`}
                            </p>
                        </div>
                    </div>
                    <ul className="divide-y divide-slate-100">
                        {notified.map((patient) => (
                            <li key={patient.id} className="flex items-center justify-between px-6 py-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">{patient.patientName}</p>
                                    <p className="text-xs text-slate-500">
                                        {patient.medicationName} · Retirada: {formatDate(parseApiDate(patient.withdrawalDate))}
                                    </p>
                                    {patient.notificationSentAt && (
                                        <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                            <Clock size={11} />
                                            Enviado às {new Date(patient.notificationSentAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    )}
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                    <CheckCircle2 size={12} />
                                    Mensagem enviada
                                </span>
                            </li>
                        ))}
                        {failed.map((patient) => (
                            <li key={patient.id} className="flex items-center justify-between px-6 py-4">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">{patient.patientName}</p>
                                    <p className="text-xs text-slate-500">{patient.medicationName}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-xs font-medium text-red-700">
                                        <XCircle size={12} />
                                        Falha no envio
                                    </span>
                                    <Button
                                        variant="secondary"
                                        onClick={() => handleSendOne(patient.id)}
                                        isLoading={sendingIds.has(patient.id)}
                                        className="text-xs"
                                    >
                                        Tentar novamente
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {/* Seção: Atrasados */}
            {overdue.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-white overflow-hidden">
                    <div className="p-6 border-b border-red-100 flex items-center gap-3">
                        <XCircle size={20} className="text-red-500" />
                        <div>
                            <h2 className="text-base font-semibold text-slate-900">Atrasados</h2>
                            <p className="text-sm text-slate-500">
                                {overdue.length} paciente{overdue.length > 1 ? 's' : ''} com retirada vencida
                            </p>
                        </div>
                    </div>
                    <ul className="divide-y divide-slate-100">
                        {overdue.map((patient) => (
                            <li key={patient.id} className="flex items-center justify-between px-6 py-4 hover:bg-slate-50">
                                <div>
                                    <p className="text-sm font-medium text-slate-900">{patient.patientName}</p>
                                    <p className="text-xs text-slate-500">
                                        {patient.medicationName} · Venceu em: {formatDate(parseApiDate(patient.withdrawalDate))}
                                    </p>
                                    <p className="text-xs text-slate-400">{patient.phoneNumber}</p>
                                </div>
                                <Button
                                    variant="secondary"
                                    onClick={() => handleSendOne(patient.id)}
                                    isLoading={sendingIds.has(patient.id)}
                                    className="flex items-center gap-2 text-sm"
                                >
                                    <Send size={14} />
                                    Enviar Aviso
                                </Button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}
