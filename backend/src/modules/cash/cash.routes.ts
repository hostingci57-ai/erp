// ============================================================================
// Nebim V3 ERP - Cash Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createCashSchema, updateCashSchema, listCashSchema, cashIdParamSchema } from './cash.schema';
import { listCash, getCash, createCash, updateCash, deleteCash } from './cash.controller';

const router = Router();

router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.CASH, 'read'), validate(listCashSchema, 'query'), listCash);
router.get('/:id', authorize(MODULES.CASH, 'read'), validate(cashIdParamSchema, 'params'), getCash);
router.post('/', authorize(MODULES.CASH, 'create'), validate(createCashSchema), createCash);
router.put('/:id', authorize(MODULES.CASH, 'update'), validate(cashIdParamSchema, 'params'), validate(updateCashSchema), updateCash);
router.delete('/:id', authorize(MODULES.CASH, 'delete'), validate(cashIdParamSchema, 'params'), deleteCash);

export default router;
