// ============================================================================
// Nebim V3 ERP - Invoices Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { cacheDel } from '../../config/redis';
import { REDIS_KEYS } from '../../shared/constants';
import { invoicesService } from './invoices.service';
import {
  CreateInvoiceInput,
  UpdateInvoiceInput,
  ListInvoicesInput,
} from './invoices.schema';

// ---------------------------------------------------------------------------
// Cache key helpers
// ---------------------------------------------------------------------------

const INVOICES_CACHE_PREFIX = `${REDIS_KEYS.CACHE}invoices:`;

async function invalidateInvoicesCache(companyId: number): Promise<void> {
  await cacheDel(`${INVOICES_CACHE_PREFIX}${companyId}:*`);
}

// ---------------------------------------------------------------------------
// GET /invoices
// ---------------------------------------------------------------------------

export async function listInvoices(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const query = req.query as unknown as ListInvoicesInput;
    const { data, total, page, limit } = await invoicesService.getAll(req.companyId, query);

    sendPaginated(res, data, total, page, limit, 'Invoices retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /invoices/:id
// ---------------------------------------------------------------------------

export async function getInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const invoice = await invoicesService.getById(id, req.companyId);

    sendSuccess(res, invoice, 'Invoice retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /invoices
// ---------------------------------------------------------------------------

export async function createInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const input = req.body as CreateInvoiceInput;
    const invoice = await invoicesService.create(req.companyId, input, req.user?.userId);

    await invalidateInvoicesCache(req.companyId);

    sendCreated(res, invoice, 'Invoice created');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /invoices/:id
// ---------------------------------------------------------------------------

export async function updateInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const input = req.body as UpdateInvoiceInput;
    const invoice = await invoicesService.update(id, req.companyId, input, req.user?.userId);

    await invalidateInvoicesCache(req.companyId);

    sendSuccess(res, invoice, 'Invoice updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /invoices/:id
// ---------------------------------------------------------------------------

export async function deleteInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    await invoicesService.delete(id, req.companyId);

    await invalidateInvoicesCache(req.companyId);

    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /invoices/:id/post
// ---------------------------------------------------------------------------

export async function postInvoiceToJournal(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const invoice = await invoicesService.postToJournal(id, req.companyId, req.user?.userId);

    await invalidateInvoicesCache(req.companyId);

    sendSuccess(res, invoice, 'Invoice posted to journal');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /invoices/:id/e-invoice
// ---------------------------------------------------------------------------

export async function sendEInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const invoice = await invoicesService.sendEInvoice(id, req.companyId);

    await invalidateInvoicesCache(req.companyId);

    sendSuccess(res, invoice, 'e-Invoice sent');
  } catch (error) {
    next(error);
  }
}
