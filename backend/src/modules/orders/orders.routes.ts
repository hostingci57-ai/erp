// ============================================================================
// Nebim V3 ERP - Orders Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createOrderSchema,
  updateOrderSchema,
  listOrdersSchema,
  orderIdParamSchema,
  orderLineIdParamSchema,
  addOrderLineSchema,
  updateOrderLineSchema,
} from './orders.schema';
import {
  listOrders,
  getOrder,
  createOrder,
  updateOrder,
  deleteOrder,
  addOrderLine,
  updateOrderLine,
  cancelOrder,
  convertOrderToInvoice,
} from './orders.controller';

const router = Router();

// All routes require auth + company context
router.use(authenticate, companyContext);

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

router.get(
  '/',
  authorize(MODULES.ORDERS, 'read'),
  validate(listOrdersSchema, 'query'),
  listOrders,
);

router.get(
  '/:id',
  authorize(MODULES.ORDERS, 'read'),
  validate(orderIdParamSchema, 'params'),
  getOrder,
);

router.post(
  '/',
  authorize(MODULES.ORDERS, 'create'),
  validate(createOrderSchema),
  createOrder,
);

router.put(
  '/:id',
  authorize(MODULES.ORDERS, 'update'),
  validate(orderIdParamSchema, 'params'),
  validate(updateOrderSchema),
  updateOrder,
);

router.delete(
  '/:id',
  authorize(MODULES.ORDERS, 'delete'),
  validate(orderIdParamSchema, 'params'),
  deleteOrder,
);

// ---------------------------------------------------------------------------
// Order Lines
// ---------------------------------------------------------------------------

router.post(
  '/:id/lines',
  authorize(MODULES.ORDERS, 'update'),
  validate(orderIdParamSchema, 'params'),
  validate(addOrderLineSchema),
  addOrderLine,
);

router.put(
  '/:id/lines/:lineId',
  authorize(MODULES.ORDERS, 'update'),
  validate(orderLineIdParamSchema, 'params'),
  validate(updateOrderLineSchema),
  updateOrderLine,
);

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

router.post(
  '/:id/cancel',
  authorize(MODULES.ORDERS, 'update'),
  validate(orderIdParamSchema, 'params'),
  cancelOrder,
);

router.post(
  '/:id/convert-to-invoice',
  authorize(MODULES.ORDERS, 'create'),
  validate(orderIdParamSchema, 'params'),
  convertOrderToInvoice,
);

export default router;
