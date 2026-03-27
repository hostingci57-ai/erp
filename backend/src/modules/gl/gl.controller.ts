// ============================================================================
// Nebim V3 ERP - GL Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { glService } from './gl.service';
import {
  CreateGlAccountInput,
  UpdateGlAccountInput,
  ListGlAccountsInput,
  CreateCostCenterInput,
  UpdateCostCenterInput,
  ListCostCentersInput,
  CreateFiscalPeriodInput,
  UpdateFiscalPeriodInput,
  ListFiscalPeriodsInput,
  TrialBalanceInput,
} from './gl.schema';

// --- GL Accounts ---

export async function listGlAccounts(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListGlAccountsInput;
    const { data, total, page, limit } = await glService.getAllAccounts(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'GL accounts retrieved');
  } catch (error) { next(error); }
}

export async function getGlAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const account = await glService.getAccountById(Number(req.params.id), req.companyId);
    sendSuccess(res, account, 'GL account retrieved');
  } catch (error) { next(error); }
}

export async function createGlAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const account = await glService.createAccount(req.companyId, req.body as CreateGlAccountInput);
    sendCreated(res, account, 'GL account created');
  } catch (error) { next(error); }
}

export async function updateGlAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const account = await glService.updateAccount(Number(req.params.id), req.companyId, req.body as UpdateGlAccountInput);
    sendSuccess(res, account, 'GL account updated');
  } catch (error) { next(error); }
}

export async function deleteGlAccount(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await glService.deleteAccount(Number(req.params.id), req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Cost Centers ---

export async function listCostCenters(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListCostCentersInput;
    const { data, total, page, limit } = await glService.getAllCostCenters(query);
    sendPaginated(res, data, total, page, limit, 'Cost centers retrieved');
  } catch (error) { next(error); }
}

export async function getCostCenter(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cc = await glService.getCostCenterByCode(req.params.code);
    sendSuccess(res, cc, 'Cost center retrieved');
  } catch (error) { next(error); }
}

export async function createCostCenter(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cc = await glService.createCostCenter(req.body as CreateCostCenterInput);
    sendCreated(res, cc, 'Cost center created');
  } catch (error) { next(error); }
}

export async function updateCostCenter(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const cc = await glService.updateCostCenter(req.params.code, req.body as UpdateCostCenterInput);
    sendSuccess(res, cc, 'Cost center updated');
  } catch (error) { next(error); }
}

export async function deleteCostCenter(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await glService.deleteCostCenter(req.params.code);
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Fiscal Periods ---

export async function listFiscalPeriods(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListFiscalPeriodsInput;
    const { data, total, page, limit } = await glService.getAllFiscalPeriods(query);
    sendPaginated(res, data, total, page, limit, 'Fiscal periods retrieved');
  } catch (error) { next(error); }
}

export async function getFiscalPeriod(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const fp = await glService.getFiscalPeriodByCode(req.params.code);
    sendSuccess(res, fp, 'Fiscal period retrieved');
  } catch (error) { next(error); }
}

export async function createFiscalPeriod(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const fp = await glService.createFiscalPeriod(req.body as CreateFiscalPeriodInput);
    sendCreated(res, fp, 'Fiscal period created');
  } catch (error) { next(error); }
}

export async function updateFiscalPeriod(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const fp = await glService.updateFiscalPeriod(req.params.code, req.body as UpdateFiscalPeriodInput);
    sendSuccess(res, fp, 'Fiscal period updated');
  } catch (error) { next(error); }
}

export async function deleteFiscalPeriod(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await glService.deleteFiscalPeriod(req.params.code);
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Trial Balance ---

export async function getTrialBalance(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as TrialBalanceInput;
    const data = await glService.getTrialBalance(req.companyId, query);
    sendSuccess(res, data, 'Trial balance retrieved');
  } catch (error) { next(error); }
}
