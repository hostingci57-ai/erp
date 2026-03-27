// ============================================================================
// Nebim V3 ERP - Cheques Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createChequeSchema,
  updateChequeSchema,
  listChequesSchema,
  chequeIdParamSchema,
  createChequeHeaderSchema,
  updateChequeHeaderSchema,
  listChequeHeadersSchema,
  chequeHeaderIdParamSchema,
} from './cheques.schema';
import {
  listCheques,
  getCheque,
  createCheque,
  updateCheque,
  deleteCheque,
  listChequeHeaders,
  getChequeHeader,
  createChequeHeader,
  updateChequeHeader,
  deleteChequeHeader,
} from './cheques.controller';

const router = Router();

router.use(authenticate, companyContext);

// Cheque Master CRUD
router.get('/', authorize(MODULES.CHEQUE, 'read'), validate(listChequesSchema, 'query'), listCheques);
router.get('/:id', authorize(MODULES.CHEQUE, 'read'), validate(chequeIdParamSchema, 'params'), getCheque);
router.post('/', authorize(MODULES.CHEQUE, 'create'), validate(createChequeSchema), createCheque);
router.put('/:id', authorize(MODULES.CHEQUE, 'update'), validate(chequeIdParamSchema, 'params'), validate(updateChequeSchema), updateCheque);
router.delete('/:id', authorize(MODULES.CHEQUE, 'delete'), validate(chequeIdParamSchema, 'params'), deleteCheque);

// Cheque Transactions
router.get('/transactions', authorize(MODULES.CHEQUE, 'read'), validate(listChequeHeadersSchema, 'query'), listChequeHeaders);
router.get('/transactions/:id', authorize(MODULES.CHEQUE, 'read'), validate(chequeHeaderIdParamSchema, 'params'), getChequeHeader);
router.post('/transactions', authorize(MODULES.CHEQUE, 'create'), validate(createChequeHeaderSchema), createChequeHeader);
router.put('/transactions/:id', authorize(MODULES.CHEQUE, 'update'), validate(chequeHeaderIdParamSchema, 'params'), validate(updateChequeHeaderSchema), updateChequeHeader);
router.delete('/transactions/:id', authorize(MODULES.CHEQUE, 'delete'), validate(chequeHeaderIdParamSchema, 'params'), deleteChequeHeader);

export default router;
