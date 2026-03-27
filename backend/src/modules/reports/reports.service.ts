// ============================================================================
// Nebim V3 ERP - Reports Module: Service Layer
// ============================================================================

import { reportsRepository } from './reports.repository';
import { SalesReportInput, InventoryReportInput } from './reports.schema';

export class ReportsService {
  async getDashboard(companyId: number): Promise<unknown> {
    return reportsRepository.getDashboard(companyId);
  }

  async getSalesReport(companyId: number, query: SalesReportInput): Promise<unknown[]> {
    switch (query.groupBy) {
      case 'product':
        return reportsRepository.getSalesReportByProduct(companyId, query.dateFrom, query.dateTo);
      case 'customer':
        return reportsRepository.getSalesReportByCustomer(companyId, query.dateFrom, query.dateTo);
      case 'date':
      default:
        return reportsRepository.getSalesReportByDate(companyId, query.dateFrom, query.dateTo);
    }
  }

  async getInventoryReport(companyId: number, query: InventoryReportInput): Promise<unknown[]> {
    return reportsRepository.getInventoryReport(companyId, query.warehouseId, query.itemId);
  }
}

export const reportsService = new ReportsService();
