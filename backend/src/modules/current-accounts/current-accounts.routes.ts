// ============================================================================
// Nebim V3 ERP - Current Accounts Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createCurrAccSchema,
  updateCurrAccSchema,
  listCurrAccSchema,
  currAccIdParamSchema,
  statementQuerySchema,
} from './current-accounts.schema';
import {
  listCurrAccounts,
  getCurrAccount,
  createCurrAccount,
  updateCurrAccount,
  deleteCurrAccount,
  getCurrAccBalance,
  getCurrAccStatement,
} from './current-accounts.controller';

const router = Router();

// All routes require auth + company context
router.use(authenticate, companyContext);

// ---------------------------------------------------------------------------
// CRUD
// ---------------------------------------------------------------------------

router.get(
  '/',
  authorize(MODULES.CURRENT_ACCOUNTS, 'read'),
  validate(listCurrAccSchema, 'query'),
  listCurrAccounts,
);

router.get(
  '/:id',
  authorize(MODULES.CURRENT_ACCOUNTS, 'read'),
  validate(currAccIdParamSchema, 'params'),
  getCurrAccount,
);

router.post(
  '/',
  authorize(MODULES.CURRENT_ACCOUNTS, 'create'),
  validate(createCurrAccSchema),
  createCurrAccount,
);

router.put(
  '/:id',
  authorize(MODULES.CURRENT_ACCOUNTS, 'update'),
  validate(currAccIdParamSchema, 'params'),
  validate(updateCurrAccSchema),
  updateCurrAccount,
);

router.delete(
  '/:id',
  authorize(MODULES.CURRENT_ACCOUNTS, 'delete'),
  validate(currAccIdParamSchema, 'params'),
  deleteCurrAccount,
);

// ---------------------------------------------------------------------------
// Balance & Statement
// ---------------------------------------------------------------------------

router.get(
  '/:id/balance',
  authorize(MODULES.CURRENT_ACCOUNTS, 'read'),
  validate(currAccIdParamSchema, 'params'),
  getCurrAccBalance,
);

router.get(
  '/:id/statement',
  authorize(MODULES.CURRENT_ACCOUNTS, 'read'),
  validate(currAccIdParamSchema, 'params'),
  validate(statementQuerySchema, 'query'),
  getCurrAccStatement,
);

export default router;
