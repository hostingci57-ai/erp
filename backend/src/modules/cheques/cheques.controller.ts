// ============================================================================
// Nebim V3 ERP - Cheques Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { chequesService } from './cheques.service';
import {
  CreateChequeInput,
  UpdateChequeInput,
  ListChequesInput,
  CreateChequeHeaderInput,
  UpdateChequeHeaderInput,
  ListChequeHeadersInput,
} from './cheques.schema';

// --- Cheque Master ---

export async function listCheques(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListChequesInput;
    const { data, total, page, limit } = await chequesService.getAllCheques(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Cheques retrieved');
  } catch (error) { next(error); }
}

export async function getCheque(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cheque = await chequesService.getChequeById(Number(req.params.id));
    sendSuccess(res, cheque, 'Cheque retrieved');
  } catch (error) { next(error); }
}

export async function createCheque(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const cheque = await chequesService.createCheque(req.companyId, req.body as CreateChequeInput);
    sendCreated(res, cheque, 'Cheque created');
  } catch (error) { next(error); }
}

export async function updateCheque(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cheque = await chequesService.updateCheque(Number(req.params.id), req.body as UpdateChequeInput);
    sendSuccess(res, cheque, 'Cheque updated');
  } catch (error) { next(error); }
}

export async function deleteCheque(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await chequesService.deleteCheque(Number(req.params.id));
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Cheque Transactions ---

export async function listChequeHeaders(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListChequeHeadersInput;
    const { data, total, page, limit } = await chequesService.getAllHeaders(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Cheque transactions retrieved');
  } catch (error) { next(error); }
}

export async function getChequeHeader(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const header = await chequesService.getHeaderById(req.params.id, req.companyId);
    sendSuccess(res, header, 'Cheque transaction retrieved');
  } catch (error) { next(error); }
}

export async function createChequeHeader(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const header = await chequesService.createHeader(req.companyId, req.body as CreateChequeHeaderInput);
    sendCreated(res, header, 'Cheque transaction created');
  } catch (error) { next(error); }
}

export async function updateChequeHeader(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const header = await chequesService.updateHeader(req.params.id, req.companyId, req.body as UpdateChequeHeaderInput);
    sendSuccess(res, header, 'Cheque transaction updated');
  } catch (error) { next(error); }
}

export async function deleteChequeHeader(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await chequesService.deleteHeader(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}
