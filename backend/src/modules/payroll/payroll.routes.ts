// ============================================================================
// Nebim V3 ERP - Payroll Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createPayrollSchema, updatePayrollSchema, listPayrollsSchema, payrollIdParamSchema } from './payroll.schema';
import { listPayrolls, getPayroll, createPayroll, updatePayroll, deletePayroll, calculatePayroll, finalizePayroll } from './payroll.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.PAYROLL, 'read'), validate(listPayrollsSchema, 'query'), listPayrolls);
router.get('/:id', authorize(MODULES.PAYROLL, 'read'), validate(payrollIdParamSchema, 'params'), getPayroll);
router.post('/', authorize(MODULES.PAYROLL, 'create'), validate(createPayrollSchema), createPayroll);
router.put('/:id', authorize(MODULES.PAYROLL, 'update'), validate(payrollIdParamSchema, 'params'), validate(updatePayrollSchema), updatePayroll);
router.delete('/:id', authorize(MODULES.PAYROLL, 'delete'), validate(payrollIdParamSchema, 'params'), deletePayroll);

router.post('/:id/calculate', authorize(MODULES.PAYROLL, 'update'), validate(payrollIdParamSchema, 'params'), calculatePayroll);
router.post('/:id/finalize', authorize(MODULES.PAYROLL, 'approve'), validate(payrollIdParamSchema, 'params'), finalizePayroll);

export default router;
