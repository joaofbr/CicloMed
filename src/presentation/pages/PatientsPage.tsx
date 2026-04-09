import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Search, AlertCircle } from 'lucide-react';
import { PageHeader, Button, Input, Dialog } from '../components/common';
import { PatientTable, PatientForm } from '../components/patients';
import { PatientApplicationService } from '../../application';
import { patientRepository, medicationRepository } from '../../infrastructure';
import type { PatientListResponseDTO, MedicationListResponseDTO } from '../../application';
import { useFeedback } from '../../app/providers';
import { extractApiErrorMessage } from '../../shared/utils';

const patientService = new PatientApplicationService(patientRepository, medicationRepository);

const todayIso = new Date().toISOString().split('T')[0];

const withdrawalSchema = z.object({
    actualWithdrawalDate: z.string().min(1, 'Informe a data de retirada'),
    nextWithdrawalDate: z.string().min(1, 'Informe a próxima retirada'),
}).refine(
    (data) => new Date(data.nextWithdrawalDate) >= new Date(data.actualWithdrawalDate),
    { message: 'A próxima retirada deve ser igual ou posterior à retirada atual', path: ['nextWithdrawalDate'] }
);

type WithdrawalFormData = z.infer<typeof withdrawalSchema>;

export function PatientsPage() {
    const navigate = useNavigate();
    const { showError, showSuccess } = useFeedback();
    const [patients, setPatients] = useState<PatientListResponseDTO[]>([]);
    const [medications, setMedications] = useState<MedicationListResponseDTO[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [withdrawalPatient, setWithdrawalPatient] = useState<PatientListResponseDTO | null>(null);
    const [isRegisteringWithdrawal, setIsRegisteringWithdrawal] = useState(false);

    const {
        register: registerWithdrawal,
        handleSubmit: handleWithdrawalSubmit,
        formState: { errors: withdrawalErrors },
        watch: watchWithdrawal,
        setValue: setWithdrawalValue,
        reset: resetWithdrawal,
    } = useForm<WithdrawalFormData>({
        resolver: zodResolver(withdrawalSchema),
        defaultValues: { actualWithdrawalDate: todayIso, nextWithdrawalDate: '' },
    });

    const watchedActualDate = watchWithdrawal('actualWithdrawalDate');

    // Auto-calc próxima retirada no dialog de Registrar Retirada
    useEffect(() => {
        if (!withdrawalPatient || !watchedActualDate) return;
        const medication = medications.find((m) => m.id === withdrawalPatient.medicationId);
        if (!medication?.cycleDays) return;

        const base = new Date(watchedActualDate);
        if (Number.isNaN(base.getTime())) return;

        const next = new Date(base);
        next.setDate(next.getDate() + medication.cycleDays);
        setWithdrawalValue('nextWithdrawalDate', next.toISOString().split('T')[0]);
    }, [watchedActualDate, withdrawalPatient, medications, setWithdrawalValue]);

    useEffect(() => {
        loadAll();
    }, []);

    const loadAll = async () => {
        setIsLoading(true);
        try {
            const [patientsData, medicationsData] = await Promise.all([
                patientService.getAllPatients(),
                medicationRepository.getAll(),
            ]);
            setPatients(patientsData);
            setMedications(medicationsData);
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    // Filtro local
    const filteredPatients = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return patients;
        return patients.filter(
            (p) =>
                p.fullName.toLowerCase().includes(q) ||
                p.phoneNumber.includes(q) ||
                p.medicationName.toLowerCase().includes(q)
        );
    }, [searchQuery, patients]);

    const handleCreatePatient = async (data: {
        name: string;
        phone: string;
        medicationId: string;
        actualWithdrawalDate: Date;
        withdrawalDate: Date;
    }) => {
        setIsSaving(true);
        try {
            await patientService.createPatient({
                name: data.name,
                phone: data.phone,
                medicationId: data.medicationId,
                actualWithdrawalDate: data.actualWithdrawalDate,
                withdrawalDate: data.withdrawalDate,
            });
            setShowForm(false);
            showSuccess('Paciente cadastrado com sucesso');
            await loadAll();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    const openWithdrawalDialog = (patient: PatientListResponseDTO) => {
        setWithdrawalPatient(patient);
        resetWithdrawal({ actualWithdrawalDate: todayIso, nextWithdrawalDate: '' });
    };

    const handleRegisterWithdrawal = async (data: WithdrawalFormData) => {
        if (!withdrawalPatient) return;
        setIsRegisteringWithdrawal(true);
        try {
            await patientService.updatePatient(withdrawalPatient.id, {
                name: withdrawalPatient.fullName,
                phone: withdrawalPatient.phoneNumber,
                medicationId: withdrawalPatient.medicationId,
                actualWithdrawalDate: new Date(data.actualWithdrawalDate),
                withdrawalDate: new Date(data.nextWithdrawalDate),
            });
            setWithdrawalPatient(null);
            showSuccess('Retirada registrada com sucesso');
            await loadAll();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsRegisteringWithdrawal(false);
        }
    };

    const handleDeletePatient = async () => {
        if (!selectedPatientId) return;
        setIsDeleting(true);
        try {
            await patientService.deletePatient(selectedPatientId);
            setDeleteDialogOpen(false);
            setSelectedPatientId(null);
            showSuccess('Paciente excluído com sucesso');
            await loadAll();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsDeleting(false);
        }
    };

    const openDeleteDialog = (patientId: string) => {
        setSelectedPatientId(patientId);
        setDeleteDialogOpen(true);
    };

    const patient = selectedPatientId ? patients.find((p) => p.id === selectedPatientId) : null;
    const withdrawalMedication = withdrawalPatient
        ? medications.find((m) => m.id === withdrawalPatient.medicationId)
        : null;

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            <PageHeader
                title="Pacientes"
                subtitle="Gerencie todos os pacientes e suas datas de retirada"
                action={
                    <Button onClick={() => setShowForm(true)} className="flex items-center gap-2">
                        <Plus size={20} />
                        Novo Paciente
                    </Button>
                }
            />

            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <Input
                    placeholder="Busque por nome, telefone ou medicamento..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-12"
                />
            </div>

            <PatientTable
                patients={filteredPatients}
                onDelete={openDeleteDialog}
                onEdit={(p) => navigate(`/patients/${p.id}/edit`)}
                onRegisterWithdrawal={openWithdrawalDialog}
                isLoading={isLoading}
            />

            {/* Modal: Novo Paciente */}
            <Dialog
                open={showForm}
                onOpenChange={setShowForm}
                title="Novo Paciente"
                description="Preencha os dados do paciente para cadastro"
            >
                <PatientForm
                    onSubmit={handleCreatePatient}
                    onCancel={() => setShowForm(false)}
                    isLoading={isSaving}
                />
            </Dialog>

            {/* Modal: Registrar Retirada */}
            <Dialog
                open={!!withdrawalPatient}
                onOpenChange={(open) => { if (!open) setWithdrawalPatient(null); }}
                title={`Registrar Retirada — ${withdrawalPatient?.fullName ?? ''}`}
                description={
                    withdrawalMedication?.cycleDays
                        ? `${withdrawalPatient?.medicationName} · ciclo de ${withdrawalMedication.cycleDays} dias`
                        : withdrawalPatient?.medicationName
                }
            >
                <form onSubmit={handleWithdrawalSubmit(handleRegisterWithdrawal)} className="space-y-4">
                    <Input
                        type="date"
                        label="Data da retirada de hoje"
                        {...registerWithdrawal('actualWithdrawalDate')}
                        error={withdrawalErrors.actualWithdrawalDate?.message}
                    />
                    <Input
                        type="date"
                        label="Próxima retirada"
                        {...registerWithdrawal('nextWithdrawalDate')}
                        error={withdrawalErrors.nextWithdrawalDate?.message}
                    />
                    {withdrawalMedication?.cycleDays && (
                        <p className="text-xs text-slate-500">
                            Próxima retirada calculada automaticamente com base no ciclo de {withdrawalMedication.cycleDays} dias.
                        </p>
                    )}
                    <div className="flex gap-3 justify-end pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setWithdrawalPatient(null)}
                            disabled={isRegisteringWithdrawal}
                        >
                            Cancelar
                        </Button>
                        <Button type="submit" isLoading={isRegisteringWithdrawal}>
                            Registrar
                        </Button>
                    </div>
                </form>
            </Dialog>

            {/* Modal: Confirmar exclusão */}
            <Dialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                title="Confirmar exclusão"
                description={`Tem certeza que deseja excluir ${patient?.fullName}? Esta ação não pode ser desfeita.`}
                footer={
                    <>
                        <Button
                            variant="secondary"
                            onClick={() => setDeleteDialogOpen(false)}
                            disabled={isDeleting}
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="danger"
                            onClick={handleDeletePatient}
                            isLoading={isDeleting}
                        >
                            Excluir
                        </Button>
                    </>
                }
            >
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
                    <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                    <div>
                        <p className="text-sm font-medium text-red-900">Esta ação é permanente</p>
                        <p className="text-sm text-red-700">Todos os dados do paciente serão removidos.</p>
                    </div>
                </div>
            </Dialog>
        </div>
    );
}
