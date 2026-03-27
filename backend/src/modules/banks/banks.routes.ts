// ============================================================================
// Nebim V3 ERP - Banks Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createBankSchema,
  updateBankSchema,
  listBanksSchema,
  bankIdParamSchema,
  bankLineIdParamSchema,
  addBankLineSchema,
  updateBankLineSchema,
} from './banks.schema';
import {
  listBanks,
  getBank,
  createBank,
  updateBank,
  deleteBank,
  addBankLine,
  updateBankLine,
} from './banks.controller';

const router = Router();

router.use(authenticate, companyContext);

// CRUD
router.get('/', authorize(MODULES.BANK, 'read'), validate(listBanksSchema, 'query'), listBanks);
router.get('/:id', authorize(MODULES.BANK, 'read'), validate(bankIdParamSchema, 'params'), getBank);
router.post('/', authorize(MODULES.BANK, 'create'), validate(createBankSchema), createBank);
router.put('/:id', authorize(MODULES.BANK, 'update'), validate(bankIdParamSchema, 'params'), validate(updateBankSchema), updateBank);
router.delete('/:id', authorize(MODULES.BANK, 'delete'), validate(bankIdParamSchema, 'params'), deleteBank);

// Lines
router.post('/:id/lines', authorize(MODULES.BANK, 'update'), validate(bankIdParamSchema, 'params'), validate(addBankLineSchema), addBankLine);
router.put('/:id/lines/:lineId', authorize(MODULES.BANK, 'update'), validate(bankLineIdParamSchema, 'params'), validate(updateBankLineSchema), updateBankLine);

export default router;
