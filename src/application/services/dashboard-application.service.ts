import { DashboardRepositoryHttp } from '../../infrastructure/repositories/dashboard.repository.http';
import type { DashboardSummaryDTO } from '../dtos';

export class DashboardApplicationService {
    constructor(private dashboardRepository: DashboardRepositoryHttp) { }

    async getDashboardSummary(): Promise<DashboardSummaryDTO> {
        return await this.dashboardRepository.getSummary();
    }
}
