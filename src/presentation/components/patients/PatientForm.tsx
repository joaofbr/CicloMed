import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { PatientResponseDTO } from '../../../application';
import { Button, Input, Select, StatusBadge } from '../common';
import { formatDate } from '../../../shared/utils';
import { medicationRepository } from '../../../infrastructure';
import { calculateReminderDate } from '../../../domain';

interface Medication {
    id: string;
    name: string;
    cycleDays?: number;
}

// --- Schema de criação (inclui datas) ---
const createSchema = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
    phone: z.string().min(10, 'Telefone inválido'),
    medicationId: z.string().min(1, 'Selecione um medicamento'),
    actualWithdrawalDate: z.string().min(1, 'Informe a data de retirada'),
    withdrawalDate: z.string().min(1, 'Informe a próxima retirada'),
}).refine(
    (d) => new Date(d.withdrawalDate) >= new Date(d.actualWithdrawalDate),
    { message: 'A próxima retirada deve ser igual ou posterior à retirada atual', path: ['withdrawalDate'] }
);

// --- Schema de edição (só dados cadastrais) ---
const editSchema = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
    phone: z.string().min(10, 'Telefone inválido'),
    medicationId: z.string().min(1, 'Selecione um medicamento'),
});

type CreateFormData = z.infer<typeof createSchema>;
type EditFormData = z.infer<typeof editSchema>;

interface PatientFormCreateProps {
    initialData?: undefined;
    onSubmit: (data: { name: string; phone: string; medicationId: string; actualWithdrawalDate: Date; withdrawalDate: Date }) => Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
}

interface PatientFormEditProps {
    initialData: PatientResponseDTO;
    onSubmit: (data: { name: string; phone: string; medicationId: string }) => Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
}

type PatientFormProps = PatientFormCreateProps | PatientFormEditProps;

const todayIso = new Date().toISOString().split('T')[0];

const statusVariantMap = { 0: 'pending', 1: 'reminder', 2: 'overdue' } as const;

export function PatientForm({ initialData, onSubmit, onCancel, isLoading = false }: PatientFormProps) {
    const [medications, setMedications] = useState<Medication[]>([]);
    const [isLoadingMedications, setIsLoadingMedications] = useState(true);
    const isEditMode = Boolean(initialData);

    useEffect(() => {
        medicationRepository.getAll()
            .then(setMedications)
            .catch(console.error)
            .finally(() => setIsLoadingMedications(false));
    }, []);

    if (isEditMode && initialData) {
        return (
            <EditForm
                initialData={initialData}
                medications={medications}
                isLoadingMedications={isLoadingMedications}
                onSubmit={onSubmit as PatientFormEditProps['onSubmit']}
                onCancel={onCancel}
                isLoading={isLoading}
            />
        );
    }

    return (
        <CreateForm
            medications={medications}
            isLoadingMedications={isLoadingMedications}
            onSubmit={onSubmit as PatientFormCreateProps['onSubmit']}
            onCancel={onCancel}
            isLoading={isLoading}
        />
    );
}

// --- Formulário de Criação ---
function CreateForm({ medications, isLoadingMedications, onSubmit, onCancel, isLoading }: {
    medications: Medication[];
    isLoadingMedications: boolean;
    onSubmit: PatientFormCreateProps['onSubmit'];
    onCancel?: () => void;
    isLoading: boolean;
}) {
    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<CreateFormData>({
        resolver: zodResolver(createSchema),
        defaultValues: { name: '', phone: '', medicationId: '', actualWithdrawalDate: todayIso, withdrawalDate: '' },
    });

    const medicationId = watch('medicationId');
    const actualWithdrawalDate = watch('actualWithdrawalDate');
    const nextWithdrawalDate = watch('withdrawalDate');

    useEffect(() => {
        if (!medicationId || !actualWithdrawalDate) return;
        const medication = medications.find((m) => m.id === medicationId);
        if (!medication?.cycleDays) return;
        const base = new Date(actualWithdrawalDate);
        if (Number.isNaN(base.getTime())) return;
        const next = new Date(base);
        next.setDate(next.getDate() + medication.cycleDays);
        setValue('withdrawalDate', next.toISOString().split('T')[0]);
    }, [medicationId, actualWithdrawalDate, medications, setValue]);

    const previewReminderDate = useMemo(() => {
        if (!nextWithdrawalDate) return null;
        const date = new Date(nextWithdrawalDate);
        return Number.isNaN(date.getTime()) ? null : calculateReminderDate(date);
    }, [nextWithdrawalDate]);

    return (
        <form onSubmit={handleSubmit((data) => onSubmit({
            name: data.name,
            phone: data.phone,
            medicationId: data.medicationId,
            actualWithdrawalDate: new Date(data.actualWithdrawalDate),
            withdrawalDate: new Date(data.withdrawalDate),
        }))} className="space-y-6">
            <Input label="Nome completo" placeholder="Digite o nome do paciente" {...register('name')} error={errors.name?.message} />
            <Input label="Telefone" placeholder="(11) 98765-4321" {...register('phone')} error={errors.phone?.message} />
            <Select
                label="Medicamento"
                {...register('medicationId')}
                error={errors.medicationId?.message}
                disabled={isLoadingMedications}
                options={[
                    { value: '', label: isLoadingMedications ? 'Carregando...' : 'Selecione um medicamento' },
                    ...medications.map((m) => ({
                        value: m.id,
                        label: m.cycleDays ? `${m.name} (${m.cycleDays} dias)` : m.name,
                    })),
                ]}
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input type="date" label="Dia da retirada" {...register('actualWithdrawalDate')} error={errors.actualWithdrawalDate?.message} />
                <Input type="date" label="Próxima retirada" {...register('withdrawalDate')} error={errors.withdrawalDate?.message} />
            </div>
            {(actualWithdrawalDate || nextWithdrawalDate) && (
                <div className="p-4 rounded-lg bg-blue-50 border border-blue-200 space-y-1 text-sm text-blue-900">
                    {actualWithdrawalDate && (
                        <p><span className="font-semibold">Retirada atual:</span> {formatDate(new Date(actualWithdrawalDate))}</p>
                    )}
                    {nextWithdrawalDate && (
                        <p><span className="font-semibold">Próxima retirada:</span> {formatDate(new Date(nextWithdrawalDate))}</p>
                    )}
                    {previewReminderDate && (
                        <p><span className="font-semibold">Aviso previsto:</span> {formatDate(previewReminderDate)}</p>
                    )}
                    <p className="text-xs text-blue-700 pt-1">O aviso é calculado automaticamente 3 dias antes da próxima retirada.</p>
                </div>
            )}
            <div className="flex gap-3 justify-end pt-4">
                <Button type={onCancel ? 'button' : 'reset'} variant="secondary" onClick={onCancel}>
                    {onCancel ? 'Cancelar' : 'Limpar'}
                </Button>
                <Button type="submit" isLoading={isLoading}>Criar Paciente</Button>
            </div>
        </form>
    );
}

// --- Formulário de Edição (só dados cadastrais) ---
function EditForm({ initialData, medications, isLoadingMedications, onSubmit, onCancel, isLoading }: {
    initialData: PatientResponseDTO;
    medications: Medication[];
    isLoadingMedications: boolean;
    onSubmit: PatientFormEditProps['onSubmit'];
    onCancel?: () => void;
    isLoading: boolean;
}) {
    const { register, handleSubmit, formState: { errors } } = useForm<EditFormData>({
        resolver: zodResolver(editSchema),
        defaultValues: {
            name: initialData.fullName,
            phone: initialData.phoneNumber,
            medicationId: initialData.medicationId,
        },
    });

    return (
        <form onSubmit={handleSubmit((data) => onSubmit(data))} className="space-y-6">
            <Input label="Nome completo" placeholder="Digite o nome do paciente" {...register('name')} error={errors.name?.message} />
            <Input label="Telefone" placeholder="(11) 98765-4321" {...register('phone')} error={errors.phone?.message} />
            <Select
                label="Medicamento"
                {...register('medicationId')}
                error={errors.medicationId?.message}
                disabled={isLoadingMedications}
                options={[
                    { value: '', label: isLoadingMedications ? 'Carregando...' : 'Selecione um medicamento' },
                    ...medications.map((m) => ({
                        value: m.id,
                        label: m.cycleDays ? `${m.name} (${m.cycleDays} dias)` : m.name,
                    })),
                ]}
            />
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-sm text-slate-700">
                <p className="font-semibold text-slate-900">Informações de retirada</p>
                <p><span className="font-medium">Última retirada:</span> {formatDate(new Date(initialData.actualWithdrawalDate))}</p>
                <p><span className="font-medium">Próxima retirada:</span> {formatDate(new Date(initialData.nextWithdrawalDate))}</p>
                <p><span className="font-medium">Data do aviso:</span> {formatDate(new Date(initialData.reminderDate))}</p>
                <p className="flex items-center gap-2">
                    <span className="font-medium">Status:</span>
                    <StatusBadge status={statusVariantMap[initialData.status]} size="sm" />
                </p>
                <p className="text-xs text-slate-500 pt-1">Para atualizar as datas de retirada, use "Registrar Retirada" na lista de pacientes.</p>
            </div>
            <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
                <Button type="submit" isLoading={isLoading}>Salvar Alterações</Button>
            </div>
        </form>
    );
}
