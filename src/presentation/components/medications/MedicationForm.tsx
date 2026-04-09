import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { MedicationResponseDTO } from '../../../application';
import { Button, Input, TextArea } from '../common';

const MedicationFormSchema = z.object({
    name: z.string().min(3, 'Nome deve ter pelo menos 3 caracteres'),
    description: z.string().optional(),
    cycleDays: z.string().optional().refine(
        (val) => !val || (Number.isInteger(Number(val)) && Number(val) >= 1),
        'Deve ser um número inteiro maior que 0'
    ),
});

type MedicationFormData = z.infer<typeof MedicationFormSchema>;

interface MedicationFormProps {
    initialData?: MedicationResponseDTO;
    onSubmit: (data: { name: string; description?: string; cycleDays?: number }) => Promise<void>;
    onCancel?: () => void;
    isLoading?: boolean;
}

export function MedicationForm({
    initialData,
    onSubmit,
    onCancel,
    isLoading = false,
}: MedicationFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<MedicationFormData>({
        resolver: zodResolver(MedicationFormSchema),
        defaultValues: {
            name: initialData?.name || '',
            description: initialData?.description || '',
            cycleDays: initialData?.cycleDays != null ? String(initialData.cycleDays) : '',
        },
    });

    return (
        <form onSubmit={handleSubmit((data) => {
            return onSubmit({
                name: data.name,
                description: data.description || undefined,
                cycleDays: data.cycleDays ? Number(data.cycleDays) : undefined,
            });
        })} className="space-y-6">
            <Input
                label="Nome do medicamento"
                placeholder="Ex: Losartana 50mg"
                {...register('name')}
                error={errors.name?.message}
            />

            <Input
                type="number"
                label="Ciclo de retirada (dias)"
                placeholder="Ex: 30"
                min={1}
                {...register('cycleDays')}
                error={errors.cycleDays?.message}
            />

            <TextArea
                label="Descrição (opcional)"
                placeholder="Descrição ou observações sobre o medicamento"
                {...register('description')}
                error={errors.description?.message}
            />

            <div className="flex gap-3 justify-end pt-4">
                <Button
                    type={onCancel ? 'button' : 'reset'}
                    variant="secondary"
                    onClick={onCancel}
                >
                    {onCancel ? 'Cancelar' : 'Limpar'}
                </Button>
                <Button type="submit" isLoading={isLoading}>
                    {initialData ? 'Atualizar' : 'Adicionar'} Medicamento
                </Button>
            </div>
        </form>
    );
}
