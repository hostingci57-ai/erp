// ============================================================================
// Nebim V3 ERP - Pickings Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { pickingsService } from './pickings.service';
import { CreatePickingInput, UpdatePickingInput, ListPickingsInput } from './pickings.schema';

export async function listPickings(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListPickingsInput;
    const { data, total, page, limit } = await pickingsService.getAll(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Pickings retrieved');
  } catch (error) { next(error); }
}

export async function getPicking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const picking = await pickingsService.getById(req.params.id, req.companyId);
    sendSuccess(res, picking, 'Picking retrieved');
  } catch (error) { next(error); }
}

export async function createPicking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const picking = await pickingsService.create(req.companyId, req.body as CreatePickingInput);
    sendCreated(res, picking, 'Picking created');
  } catch (error) { next(error); }
}

export async function updatePicking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const picking = await pickingsService.update(req.params.id, req.companyId, req.body as UpdatePickingInput);
    sendSuccess(res, picking, 'Picking updated');
  } catch (error) { next(error); }
}

export async function deletePicking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await pickingsService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

export async function confirmPicking(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const confirmedBy = req.user?.email ?? 'system';
    const picking = await pickingsService.confirm(req.params.id, req.companyId, confirmedBy);
    sendSuccess(res, picking, 'Picking confirmed');
  } catch (error) { next(error); }
}
