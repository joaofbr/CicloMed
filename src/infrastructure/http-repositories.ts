import { PatientRepositoryHttp } from './repositories/patient.repository.http';
import { DashboardRepositoryHttp } from './repositories/dashboard.repository.http';
import { MedicationRepositoryHttp } from './repositories/medication.repository.http';
import { NotificationRepositoryHttp } from './repositories/notification.repository.http';

// Instâncias dos repositórios HTTP
export const patientRepository = new PatientRepositoryHttp();
export const dashboardRepository = new DashboardRepositoryHttp();
export const medicationRepository = new MedicationRepositoryHttp();
export const notificationRepository = new NotificationRepositoryHttp();