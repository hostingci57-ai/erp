// ============================================================================
// Nebim V3 ERP - Cash Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { cashService } from './cash.service';
import { CreateCashInput, UpdateCashInput, ListCashInput } from './cash.schema';

export async function listCash(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListCashInput;
    const { data, total, page, limit } = await cashService.getAll(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Cash transactions retrieved');
  } catch (error) { next(error); }
}

export async function getCash(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const cash = await cashService.getById(req.params.id, req.companyId);
    sendSuccess(res, cash, 'Cash transaction retrieved');
  } catch (error) { next(error); }
}

export async function createCash(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const cash = await cashService.create(req.companyId, req.body as CreateCashInput, req.user?.userId);
    sendCreated(res, cash, 'Cash transaction created');
  } catch (error) { next(error); }
}

export async function updateCash(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const cash = await cashService.update(req.params.id, req.companyId, req.body as UpdateCashInput, req.user?.userId);
    sendSuccess(res, cash, 'Cash transaction updated');
  } catch (error) { next(error); }
}

export async function deleteCash(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await cashService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}
