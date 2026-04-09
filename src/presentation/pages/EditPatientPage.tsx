import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageHeader, Button } from '../components/common';
import { PatientForm } from '../components/patients';
import { PatientApplicationService } from '../../application';
import { patientRepository, medicationRepository } from '../../infrastructure';
import type { PatientResponseDTO } from '../../application/dtos';
import { useFeedback } from '../../app/providers';
import { extractApiErrorMessage } from '../../shared/utils';

const patientService = new PatientApplicationService(patientRepository, medicationRepository);

export function EditPatientPage() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const { showError, showSuccess } = useFeedback();
    const [patient, setPatient] = useState<PatientResponseDTO | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadPatient();
    }, [id]);

    const loadPatient = async () => {
        setIsLoading(true);
        try {
            if (!id) return;
            const data = await patientService.getPatientById(id);
            setPatient(data);
        } catch (error) {
            console.error('Error loading patient:', error);
            showError(extractApiErrorMessage(error));
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdatePatient = async (data: {
        name: string;
        phone: string;
        medicationId: string;
    }) => {
        if (!id) return;

        setIsSaving(true);
        try {
            await patientService.updatePatient(id, {
                name: data.name,
                phone: data.phone,
                medicationId: data.medicationId,
            });
            showSuccess('Paciente atualizado com sucesso');
            navigate('/patients');
        } catch (error) {
            console.error('Error updating patient:', error);
            showError(extractApiErrorMessage(error));
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96">
                <p className="text-slate-600">Carregando paciente...</p>
            </div>
        );
    }

    if (!patient) {
        return (
            <div className="space-y-6 max-w-4xl mx-auto">
                <PageHeader title="Paciente não encontrado" />
                <Button onClick={() => navigate('/patients')}>
                    Voltar para pacientes
                </Button>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate('/patients')}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    aria-label="Voltar"
                >
                    <ArrowLeft size={20} className="text-slate-600" />
                </button>
                <PageHeader title={`Editar: ${patient.fullName}`} subtitle="Atualize os dados do paciente" />
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-8">
                <PatientForm
                    initialData={patient}
                    onSubmit={handleUpdatePatient}
                    onCancel={() => navigate('/patients')}
                    isLoading={isSaving}
                />
            </div>
        </div>
    );
}
