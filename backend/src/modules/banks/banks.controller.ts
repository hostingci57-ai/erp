// ============================================================================
// Nebim V3 ERP - Banks Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { banksService } from './banks.service';
import {
  CreateBankInput,
  UpdateBankInput,
  ListBanksInput,
  AddBankLineInput,
  UpdateBankLineInput,
} from './banks.schema';

// ---------------------------------------------------------------------------
// GET /banks
// ---------------------------------------------------------------------------

export async function listBanks(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListBanksInput;
    const { data, total, page, limit } = await banksService.getAll(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Bank transactions retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /banks/:id
// ---------------------------------------------------------------------------

export async function getBank(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const bank = await banksService.getById(req.params.id, req.companyId);
    sendSuccess(res, bank, 'Bank transaction retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /banks
// ---------------------------------------------------------------------------

export async function createBank(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const input = req.body as CreateBankInput;
    const bank = await banksService.create(req.companyId, input, req.user?.userId);
    sendCreated(res, bank, 'Bank transaction created');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /banks/:id
// ---------------------------------------------------------------------------

export async function updateBank(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const bank = await banksService.update(req.params.id, req.companyId, req.body as UpdateBankInput, req.user?.userId);
    sendSuccess(res, bank, 'Bank transaction updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /banks/:id
// ---------------------------------------------------------------------------

export async function deleteBank(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await banksService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /banks/:id/lines
// ---------------------------------------------------------------------------

export async function addBankLine(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const line = await banksService.addLine(req.params.id, req.companyId, req.body as AddBankLineInput);
    sendCreated(res, line, 'Bank line added');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /banks/:id/lines/:lineId
// ---------------------------------------------------------------------------

export async function updateBankLine(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const line = await banksService.updateLine(req.params.id, req.params.lineId, req.companyId, req.body as UpdateBankLineInput);
    sendSuccess(res, line, 'Bank line updated');
  } catch (error) {
    next(error);
  }
}
