// ============================================================================
// Nebim V3 ERP - GL Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createGlAccountSchema,
  updateGlAccountSchema,
  listGlAccountsSchema,
  glAccountIdParamSchema,
  createCostCenterSchema,
  updateCostCenterSchema,
  listCostCentersSchema,
  costCenterCodeParamSchema,
  createFiscalPeriodSchema,
  updateFiscalPeriodSchema,
  listFiscalPeriodsSchema,
  fiscalPeriodCodeParamSchema,
  trialBalanceSchema,
} from './gl.schema';
import {
  listGlAccounts,
  getGlAccount,
  createGlAccount,
  updateGlAccount,
  deleteGlAccount,
  listCostCenters,
  getCostCenter,
  createCostCenter,
  updateCostCenter,
  deleteCostCenter,
  listFiscalPeriods,
  getFiscalPeriod,
  createFiscalPeriod,
  updateFiscalPeriod,
  deleteFiscalPeriod,
  getTrialBalance,
} from './gl.controller';

const router = Router();

router.use(authenticate, companyContext);

// GL Accounts
router.get('/accounts', authorize(MODULES.ACCOUNTING, 'read'), validate(listGlAccountsSchema, 'query'), listGlAccounts);
router.get('/accounts/:id', authorize(MODULES.ACCOUNTING, 'read'), validate(glAccountIdParamSchema, 'params'), getGlAccount);
router.post('/accounts', authorize(MODULES.ACCOUNTING, 'create'), validate(createGlAccountSchema), createGlAccount);
router.put('/accounts/:id', authorize(MODULES.ACCOUNTING, 'update'), validate(glAccountIdParamSchema, 'params'), validate(updateGlAccountSchema), updateGlAccount);
router.delete('/accounts/:id', authorize(MODULES.ACCOUNTING, 'delete'), validate(glAccountIdParamSchema, 'params'), deleteGlAccount);

// Cost Centers
router.get('/cost-centers', authorize(MODULES.ACCOUNTING, 'read'), validate(listCostCentersSchema, 'query'), listCostCenters);
router.get('/cost-centers/:code', authorize(MODULES.ACCOUNTING, 'read'), validate(costCenterCodeParamSchema, 'params'), getCostCenter);
router.post('/cost-centers', authorize(MODULES.ACCOUNTING, 'create'), validate(createCostCenterSchema), createCostCenter);
router.put('/cost-centers/:code', authorize(MODULES.ACCOUNTING, 'update'), validate(costCenterCodeParamSchema, 'params'), validate(updateCostCenterSchema), updateCostCenter);
router.delete('/cost-centers/:code', authorize(MODULES.ACCOUNTING, 'delete'), validate(costCenterCodeParamSchema, 'params'), deleteCostCenter);

// Fiscal Periods
router.get('/fiscal-periods', authorize(MODULES.ACCOUNTING, 'read'), validate(listFiscalPeriodsSchema, 'query'), listFiscalPeriods);
router.get('/fiscal-periods/:code', authorize(MODULES.ACCOUNTING, 'read'), validate(fiscalPeriodCodeParamSchema, 'params'), getFiscalPeriod);
router.post('/fiscal-periods', authorize(MODULES.ACCOUNTING, 'create'), validate(createFiscalPeriodSchema), createFiscalPeriod);
router.put('/fiscal-periods/:code', authorize(MODULES.ACCOUNTING, 'update'), validate(fiscalPeriodCodeParamSchema, 'params'), validate(updateFiscalPeriodSchema), updateFiscalPeriod);
router.delete('/fiscal-periods/:code', authorize(MODULES.ACCOUNTING, 'delete'), validate(fiscalPeriodCodeParamSchema, 'params'), deleteFiscalPeriod);

// Trial Balance
router.get('/trial-balance', authorize(MODULES.ACCOUNTING, 'read'), validate(trialBalanceSchema, 'query'), getTrialBalance);

export default router;
