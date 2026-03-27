// ============================================================================
// Nebim V3 ERP - Invoices Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  listInvoicesSchema,
  invoiceIdParamSchema,
} from './invoices.schema';
import {
  listInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  postInvoiceToJournal,
  sendEInvoice,
} from './invoices.controller';

const router = Router();

// All routes require auth + company context
router.use(authenticate, companyContext);

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

router.get(
  '/',
  authorize(MODULES.INVOICES, 'read'),
  validate(listInvoicesSchema, 'query'),
  listInvoices,
);

router.get(
  '/:id',
  authorize(MODULES.INVOICES, 'read'),
  validate(invoiceIdParamSchema, 'params'),
  getInvoice,
);

router.post(
  '/',
  authorize(MODULES.INVOICES, 'create'),
  validate(createInvoiceSchema),
  createInvoice,
);

router.put(
  '/:id',
  authorize(MODULES.INVOICES, 'update'),
  validate(invoiceIdParamSchema, 'params'),
  validate(updateInvoiceSchema),
  updateInvoice,
);

router.delete(
  '/:id',
  authorize(MODULES.INVOICES, 'delete'),
  validate(invoiceIdParamSchema, 'params'),
  deleteInvoice,
);

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

router.post(
  '/:id/post',
  authorize(MODULES.INVOICES, 'approve'),
  validate(invoiceIdParamSchema, 'params'),
  postInvoiceToJournal,
);

router.post(
  '/:id/e-invoice',
  authorize(MODULES.INVOICES, 'approve'),
  validate(invoiceIdParamSchema, 'params'),
  sendEInvoice,
);

export default router;
