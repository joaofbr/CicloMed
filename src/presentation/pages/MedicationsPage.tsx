import { useEffect, useState } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import { PageHeader, Button, Dialog } from '../components/common';
import { MedicationForm } from '../components/medications';
import { MedicationApplicationService } from '../../application';
import { medicationRepository } from '../../infrastructure';
import { useFeedback } from '../../app/providers';
import { extractApiErrorMessage } from '../../shared/utils';
import type { MedicationListResponseDTO, MedicationResponseDTO } from '../../application/dtos';

const medicationService = new MedicationApplicationService(medicationRepository);

export function MedicationsPage() {
    const { showError, showSuccess } = useFeedback();
    const [medications, setMedications] = useState<MedicationListResponseDTO[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingMedication, setEditingMedication] = useState<MedicationResponseDTO | null>(null);
    const [isSaving, setIsSaving] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedMedicationId, setSelectedMedicationId] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        loadMedications();
    }, []);

    const loadMedications = async () => {
        setIsLoading(true);
        try {
            const data = await medicationService.getAllMedications();
            setMedications(data);
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateMedication = async (data: { name: string; description?: string; cycleDays?: number }) => {
        setIsSaving(true);
        try {
            await medicationService.createMedication(data);
            setShowForm(false);
            showSuccess('Medicamento cadastrado com sucesso');
            await loadMedications();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    const handleUpdateMedication = async (data: { name: string; description?: string; cycleDays?: number }) => {
        if (!editingMedication) return;

        setIsSaving(true);
        try {
            await medicationService.updateMedication(editingMedication.id, data);
            setEditingMedication(null);
            showSuccess('Medicamento atualizado com sucesso');
            await loadMedications();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    const handleDeleteMedication = async () => {
        if (!selectedMedicationId) return;

        setIsDeleting(true);
        try {
            await medicationService.deleteMedication(selectedMedicationId);
            setDeleteDialogOpen(false);
            setSelectedMedicationId(null);
            showSuccess('Medicamento excluído com sucesso');
            await loadMedications();
        } catch (error) {
            showError(extractApiErrorMessage(error));
        } finally {
            setIsDeleting(false);
        }
    };

    const openDeleteDialog = (medicationId: string) => {
        setSelectedMedicationId(medicationId);
        setDeleteDialogOpen(true);
    };

    const selectedMedication = selectedMedicationId
        ? medications.find((m) => m.id === selectedMedicationId)
        : null;

    return (
        <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex items-center justify-between">
                <PageHeader title="Medicamentos" subtitle="Gerencie a lista de medicamentos disponíveis" />
                <Button
                    onClick={() => {
                        setEditingMedication(null);
                        setShowForm(true);
                    }}
                    className="flex items-center gap-2"
                >
                    <Plus size={20} />
                    Novo Medicamento
                </Button>
            </div>

            {isLoading ? (
                <div className="flex items-center justify-center p-8">
                    <p className="text-slate-600">Carregando medicamentos...</p>
                </div>
            ) : medications.length === 0 ? (
                <div className="rounded-lg border border-slate-200 p-8 text-center">
                    <p className="text-slate-600">Nenhum medicamento cadastrado</p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-lg border border-slate-200">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50">
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Nome</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Ciclo</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Descrição</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Status</th>
                                <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {medications.map((medication) => (
                                <tr key={medication.id} className="border-b border-slate-200 hover:bg-slate-50">
                                    <td className="px-6 py-4 text-sm text-slate-900 font-medium">{medication.name}</td>
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {medication.cycleDays ? `${medication.cycleDays} dias` : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">
                                        {medication.description || '-'}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {medication.isActive ? (
                                            <span className="inline-flex items-center rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                                                Ativo
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                                                Inativo
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={async () => {
                                                    const med = await medicationService.getMedicationById(medication.id);
                                                    if (med) setEditingMedication(med);
                                                }}
                                                className="p-1.5 text-slate-500 hover:text-blue-600 transition-colors"
                                                aria-label="Editar"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => openDeleteDialog(medication.id)}
                                                className="p-1.5 text-slate-500 hover:text-red-600 transition-colors"
                                                aria-label="Deletar"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Dialog
                open={showForm || !!editingMedication}
                onOpenChange={(open) => {
                    setShowForm(open);
                    if (!open) setEditingMedication(null);
                }}
                title={editingMedication ? `Editar: ${editingMedication.name}` : 'Novo Medicamento'}
            >
                <MedicationForm
                    initialData={editingMedication || undefined}
                    onSubmit={editingMedication ? handleUpdateMedication : handleCreateMedication}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingMedication(null);
                    }}
                    isLoading={isSaving}
                />
            </Dialog>

            <Dialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                title="Confirmar exclusão"
                description={`Tem certeza que deseja excluir ${selectedMedication?.name}? Esta ação não pode ser desfeita.`}
            >
                <div className="flex gap-3 justify-end pt-4">
                    <Button
                        variant="secondary"
                        onClick={() => setDeleteDialogOpen(false)}
                        disabled={isDeleting}
                    >
                        Cancelar
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleDeleteMedication}
                        isLoading={isDeleting}
                    >
                        Excluir
                    </Button>
                </div>
            </Dialog>
        </div>
    );
}
