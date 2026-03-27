// ============================================================================
// Nebim V3 ERP - Items Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createItemSchema,
  updateItemSchema,
  listItemsSchema,
  itemIdParamSchema,
} from './items.schema';
import {
  listItems,
  getItem,
  createItem,
  updateItem,
  deleteItem,
  getItemVariants,
  getItemBarcodes,
  getItemStockLevels,
} from './items.controller';

const router = Router();

// All routes require auth + company context
router.use(authenticate, companyContext);

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

router.get(
  '/',
  authorize(MODULES.ITEMS, 'read'),
  validate(listItemsSchema, 'query'),
  listItems,
);

router.get(
  '/:id',
  authorize(MODULES.ITEMS, 'read'),
  validate(itemIdParamSchema, 'params'),
  getItem,
);

router.post(
  '/',
  authorize(MODULES.ITEMS, 'create'),
  validate(createItemSchema),
  createItem,
);

router.put(
  '/:id',
  authorize(MODULES.ITEMS, 'update'),
  validate(itemIdParamSchema, 'params'),
  validate(updateItemSchema),
  updateItem,
);

router.delete(
  '/:id',
  authorize(MODULES.ITEMS, 'delete'),
  validate(itemIdParamSchema, 'params'),
  deleteItem,
);

// ---------------------------------------------------------------------------
// Sub-resources
// ---------------------------------------------------------------------------

router.get(
  '/:id/variants',
  authorize(MODULES.ITEMS, 'read'),
  validate(itemIdParamSchema, 'params'),
  getItemVariants,
);

router.get(
  '/:id/barcodes',
  authorize(MODULES.ITEMS, 'read'),
  validate(itemIdParamSchema, 'params'),
  getItemBarcodes,
);

router.get(
  '/:id/stock-levels',
  authorize(MODULES.ITEMS, 'read'),
  validate(itemIdParamSchema, 'params'),
  getItemStockLevels,
);

export default router;
