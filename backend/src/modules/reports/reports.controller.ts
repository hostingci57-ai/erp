// ============================================================================
// Nebim V3 ERP - Reports Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { reportsService } from './reports.service';
import { SalesReportInput, InventoryReportInput } from './reports.schema';

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const data = await reportsService.getDashboard(req.companyId);
    sendSuccess(res, data, 'Dashboard data retrieved');
  } catch (error) { next(error); }
}

export async function getSalesReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const data = await reportsService.getSalesReport(req.companyId, req.query as unknown as SalesReportInput);
    sendSuccess(res, data, 'Sales report retrieved');
  } catch (error) { next(error); }
}

export async function getInventoryReport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const data = await reportsService.getInventoryReport(req.companyId, req.query as unknown as InventoryReportInput);
    sendSuccess(res, data, 'Inventory report retrieved');
  } catch (error) { next(error); }
}
