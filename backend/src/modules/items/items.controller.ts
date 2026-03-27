// ============================================================================
// Nebim V3 ERP - Items Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { cacheDel } from '../../config/redis';
import { REDIS_KEYS, CACHE_TTL } from '../../shared/constants';
import { itemsService } from './items.service';
import { CreateItemInput, UpdateItemInput, ListItemsInput } from './items.schema';

// ---------------------------------------------------------------------------
// Cache key helpers
// ---------------------------------------------------------------------------

const ITEMS_CACHE_PREFIX = `${REDIS_KEYS.CACHE}items:`;

async function invalidateItemsCache(companyId: number): Promise<void> {
  await cacheDel(`${ITEMS_CACHE_PREFIX}${companyId}:*`);
}

// ---------------------------------------------------------------------------
// GET /items
// ---------------------------------------------------------------------------

export async function listItems(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const query = req.query as unknown as ListItemsInput;
    const { data, total, page, limit } = await itemsService.getAll(req.companyId, query);

    sendPaginated(res, data, total, page, limit, 'Items retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /items/:id
// ---------------------------------------------------------------------------

export async function getItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const item = await itemsService.getById(id, req.companyId);

    sendSuccess(res, item, 'Item retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /items
// ---------------------------------------------------------------------------

export async function createItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const input = req.body as CreateItemInput;
    const item = await itemsService.create(req.companyId, input, req.user?.userId);

    await invalidateItemsCache(req.companyId);

    sendCreated(res, item, 'Item created');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /items/:id
// ---------------------------------------------------------------------------

export async function updateItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const input = req.body as UpdateItemInput;
    const item = await itemsService.update(id, req.companyId, input, req.user?.userId);

    await invalidateItemsCache(req.companyId);

    sendSuccess(res, item, 'Item updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /items/:id
// ---------------------------------------------------------------------------

export async function deleteItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    await itemsService.delete(id, req.companyId);

    await invalidateItemsCache(req.companyId);

    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /items/:id/variants
// ---------------------------------------------------------------------------

export async function getItemVariants(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const variants = await itemsService.getVariants(id, req.companyId);

    sendSuccess(res, variants, 'Item variants retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /items/:id/barcodes
// ---------------------------------------------------------------------------

export async function getItemBarcodes(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const barcodes = await itemsService.getBarcodes(id, req.companyId);

    sendSuccess(res, barcodes, 'Item barcodes retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /items/:id/stock-levels
// ---------------------------------------------------------------------------

export async function getItemStockLevels(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = Number(req.params.id);
    const stockLevels = await itemsService.getStockLevels(id, req.companyId);

    sendSuccess(res, stockLevels, 'Item stock levels retrieved');
  } catch (error) {
    next(error);
  }
}
