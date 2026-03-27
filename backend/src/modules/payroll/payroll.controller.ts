// ============================================================================
// Nebim V3 ERP - Payroll Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { payrollService } from './payroll.service';
import { CreatePayrollInput, UpdatePayrollInput, ListPayrollsInput } from './payroll.schema';

export async function listPayrolls(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const { data, total, page, limit } = await payrollService.getAll(req.companyId, req.query as unknown as ListPayrollsInput);
    sendPaginated(res, data, total, page, limit, 'Payrolls retrieved');
  } catch (error) { next(error); }
}

export async function getPayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const payroll = await payrollService.getById(req.params.id, req.companyId);
    sendSuccess(res, payroll, 'Payroll retrieved');
  } catch (error) { next(error); }
}

export async function createPayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const payroll = await payrollService.create(req.companyId, req.body as CreatePayrollInput);
    sendCreated(res, payroll, 'Payroll created');
  } catch (error) { next(error); }
}

export async function updatePayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const payroll = await payrollService.update(req.params.id, req.companyId, req.body as UpdatePayrollInput);
    sendSuccess(res, payroll, 'Payroll updated');
  } catch (error) { next(error); }
}

export async function deletePayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await payrollService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

export async function calculatePayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const result = await payrollService.calculate(req.params.id, req.companyId);
    sendSuccess(res, result, 'Payroll calculated');
  } catch (error) { next(error); }
}

export async function finalizePayroll(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const result = await payrollService.finalize(req.params.id, req.companyId);
    sendSuccess(res, result, 'Payroll finalized');
  } catch (error) { next(error); }
}
