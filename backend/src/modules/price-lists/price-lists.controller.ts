// ============================================================================
// Nebim V3 ERP - Price Lists Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { priceListsService } from './price-lists.service';
import { CreatePriceListInput, UpdatePriceListInput, ListPriceListsInput } from './price-lists.schema';

export async function listPriceLists(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListPriceListsInput;
    const { data, total, page, limit } = await priceListsService.getAll(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Price lists retrieved');
  } catch (error) { next(error); }
}

export async function getPriceList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const pl = await priceListsService.getById(req.params.id, req.companyId);
    sendSuccess(res, pl, 'Price list retrieved');
  } catch (error) { next(error); }
}

export async function createPriceList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const pl = await priceListsService.create(req.companyId, req.body as CreatePriceListInput);
    sendCreated(res, pl, 'Price list created');
  } catch (error) { next(error); }
}

export async function updatePriceList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const pl = await priceListsService.update(req.params.id, req.companyId, req.body as UpdatePriceListInput);
    sendSuccess(res, pl, 'Price list updated');
  } catch (error) { next(error); }
}

export async function deletePriceList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await priceListsService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

export async function confirmPriceList(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const pl = await priceListsService.confirm(req.params.id, req.companyId);
    sendSuccess(res, pl, 'Price list confirmed');
  } catch (error) { next(error); }
}
