import { useCallback, useEffect, useState } from 'react';
import { Activity, AlertCircle, Users, Bell } from 'lucide-react';
import { PageHeader, StatCard } from '../components/common';
import { NotificationPanel } from '../components/dashboard';
import { DashboardApplicationService, NotificationApplicationService } from '../../application';
import { dashboardRepository, notificationRepository } from '../../infrastructure';
import type { DashboardSummaryDTO } from '../../application/dtos';
import { useFeedback } from '../../app/providers';
import { extractApiErrorMessage } from '../../shared/utils';

const dashboardService = new DashboardApplicationService(dashboardRepository);
const notificationService = new NotificationApplicationService(notificationRepository);

export function DashboardPage() {
    const { showError, showSuccess } = useFeedback();
    const [summary, setSummary] = useState<DashboardSummaryDTO | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadDashboard = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await dashboardService.getDashboardSummary();
            setSummary(data);
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleSendToPatient = async (patientId: string) => {
        try {
            const result = await notificationService.sendToPatient(patientId);
            if (result.success) {
                showSuccess('Aviso enviado com sucesso');
            } else {
                showError(result.error ?? 'Falha ao enviar aviso');
            }
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            await loadDashboard();
        }
    };

    const handleSendToAll = async (patientIds: string[]) => {
        try {
            const result = await notificationService.sendToAll(patientIds);
            showSuccess(`${result.sent} aviso${result.sent !== 1 ? 's' : ''} enviado${result.sent !== 1 ? 's' : ''}${result.failed > 0 ? ` · ${result.failed} com falha` : ''}`);
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            await loadDashboard();
        }
    };

    if (isLoading || !summary) {
        return (
            <div className="flex items-center justify-center h-96">
                <p className="text-slate-600">Carregando dashboard...</p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-[90rem] space-y-8">
            <PageHeader
                title="Dashboard"
                subtitle="Bem-vindo ao CicloMed. Acompanhe o status dos medicamentos"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total de Pacientes"
                    value={summary.totalPatients}
                    icon={<Users size={32} />}
                    color="blue"
                />
                <StatCard
                    title="Avisos Próximos"
                    value={summary.patientsWithUpcomingReminder}
                    icon={<Bell size={32} />}
                    color="amber"
                />
                <StatCard
                    title="Atrasados"
                    value={summary.overduePatients}
                    icon={<AlertCircle size={32} />}
                    color="red"
                />
                <StatCard
                    title="Notificações Hoje"
                    value={summary.patientsToNotifyToday}
                    icon={<Activity size={32} />}
                    color="green"
                />
            </div>

            <NotificationPanel
                patients={summary.patientsPendingWithdrawal}
                onSendToPatient={handleSendToPatient}
                onSendToAll={handleSendToAll}
            />
        </div>
    );
}
