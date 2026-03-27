// ============================================================================
// Nebim V3 ERP - Orders Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { cacheDel } from '../../config/redis';
import { REDIS_KEYS } from '../../shared/constants';
import { ordersService } from './orders.service';
import {
  CreateOrderInput,
  UpdateOrderInput,
  ListOrdersInput,
  AddOrderLineInput,
  UpdateOrderLineInput,
} from './orders.schema';

// ---------------------------------------------------------------------------
// Cache key helpers
// ---------------------------------------------------------------------------

const ORDERS_CACHE_PREFIX = `${REDIS_KEYS.CACHE}orders:`;

async function invalidateOrdersCache(companyId: number): Promise<void> {
  await cacheDel(`${ORDERS_CACHE_PREFIX}${companyId}:*`);
}

// ---------------------------------------------------------------------------
// GET /orders
// ---------------------------------------------------------------------------

export async function listOrders(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const query = req.query as unknown as ListOrdersInput;
    const { data, total, page, limit } = await ordersService.getAll(req.companyId, query);

    sendPaginated(res, data, total, page, limit, 'Orders retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /orders/:id
// ---------------------------------------------------------------------------

export async function getOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const order = await ordersService.getById(id, req.companyId);

    sendSuccess(res, order, 'Order retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /orders
// ---------------------------------------------------------------------------

export async function createOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const input = req.body as CreateOrderInput;
    const order = await ordersService.create(req.companyId, input, req.user?.userId);

    await invalidateOrdersCache(req.companyId);

    sendCreated(res, order, 'Order created');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /orders/:id
// ---------------------------------------------------------------------------

export async function updateOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const input = req.body as UpdateOrderInput;
    const order = await ordersService.update(id, req.companyId, input, req.user?.userId);

    await invalidateOrdersCache(req.companyId);

    sendSuccess(res, order, 'Order updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// DELETE /orders/:id
// ---------------------------------------------------------------------------

export async function deleteOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    await ordersService.delete(id, req.companyId);

    await invalidateOrdersCache(req.companyId);

    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /orders/:id/lines
// ---------------------------------------------------------------------------

export async function addOrderLine(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const orderId = req.params.id;
    const input = req.body as AddOrderLineInput;
    const line = await ordersService.addLine(orderId, req.companyId, input);

    await invalidateOrdersCache(req.companyId);

    sendCreated(res, line, 'Order line added');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /orders/:id/lines/:lineId
// ---------------------------------------------------------------------------

export async function updateOrderLine(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const orderId = req.params.id;
    const lineId = req.params.lineId;
    const input = req.body as UpdateOrderLineInput;
    const line = await ordersService.updateLine(orderId, lineId, req.companyId, input);

    await invalidateOrdersCache(req.companyId);

    sendSuccess(res, line, 'Order line updated');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /orders/:id/cancel
// ---------------------------------------------------------------------------

export async function cancelOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const order = await ordersService.cancelOrder(id, req.companyId, req.user?.userId);

    await invalidateOrdersCache(req.companyId);

    sendSuccess(res, order, 'Order cancelled');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /orders/:id/convert-to-invoice
// ---------------------------------------------------------------------------

export async function convertOrderToInvoice(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.companyId) {
      throw new ForbiddenError('Company context is required');
    }

    const id = req.params.id;
    const invoice = await ordersService.convertToInvoice(id, req.companyId, req.user?.userId);

    await invalidateOrdersCache(req.companyId);

    sendCreated(res, invoice, 'Order converted to invoice');
  } catch (error) {
    next(error);
  }
}
