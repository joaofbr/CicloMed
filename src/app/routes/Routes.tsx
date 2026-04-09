import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '../../presentation/layouts';
import { DashboardPage, PatientsPage, EditPatientPage, MedicationsPage } from '../../presentation/pages';

export function AppRoutes() {
    return (
        <Router>
            <MainLayout>
                <Routes>
                    <Route path="/" element={<DashboardPage />} />
                    <Route path="/patients" element={<PatientsPage />} />
                    <Route path="/patients/:id/edit" element={<EditPatientPage />} />
                    <Route path="/medications" element={<MedicationsPage />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </MainLayout>
        </Router>
    );
}
