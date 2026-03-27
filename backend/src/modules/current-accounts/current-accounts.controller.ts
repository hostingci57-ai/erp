// ============================================================================
// Nebim V3 ERP - Current Accounts Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { currentAccountsService } from './current-accounts.service';
import {
  CreateCurrAccInput,
  UpdateCurrAccInput,
  ListCurrAccInput,
  StatementQueryInput,
} from './current-accounts.schema';

// ---------------------------------------------------------------------------
// GET /current-accounts
// ---------------------------------------------------------------------------

export async function listCurrAccounts(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const query = req.query as unknown as ListCurrAccInput;
    const { data, total, page, limit } = await currentAccountsService.getAll(
      req.companyId,
      query,
    );

    sendPaginated(res, data, total, page, limit, 'Current accounts retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /current-accounts/:id
// ---------------------------------------------------------------------------

export async function getCurrAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const account = await currentAccountsService.getById(id, req.companyId);

    sendSuccess(res, account, 'Current account retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /current-accounts
// ---------------------------------------------------------------------------

export async function createCurrAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const input = req.body as CreateCurrAccInput;
    const account = await currentAccountsService.create(
      req.companyId,
      input,
      req.user?.userId,
    );

    sendCreated(res, account, 'Current account created');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /current-accounts/:id
// ---------------------------------------------------------------------------

export async function updateCurrAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const input = req.body as UpdateCurrAccInput;
    const account = await currentAccountsService.update(
      id,
      req.companyId,
      input,
      req.user?.userId,
    );

    sendSuccess(res, account, 'Current account updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /current-accounts/:id
// ---------------------------------------------------------------------------

export async function deleteCurrAccount(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    await currentAccountsService.delete(id, req.companyId);

    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /current-accounts/:id/balance
// ---------------------------------------------------------------------------

export async function getCurrAccBalance(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const balance = await currentAccountsService.getBalance(id, req.companyId);

    sendSuccess(res, balance, 'Balance retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /current-accounts/:id/statement
// ---------------------------------------------------------------------------

export async function getCurrAccStatement(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const query = req.query as unknown as StatementQueryInput;
    const { data, total, page, limit } = await currentAccountsService.getStatement(
      id,
      req.companyId,
      query,
    );

    sendPaginated(res, data, total, page, limit, 'Statement retrieved');
  } catch (error) {
    next(error);
  }
}
