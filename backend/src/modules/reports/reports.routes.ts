// ============================================================================
// Nebim V3 ERP - Reports Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { salesReportSchema, inventoryReportSchema } from './reports.schema';
import { getDashboard, getSalesReport, getInventoryReport } from './reports.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/dashboard', authorize(MODULES.DASHBOARD, 'read'), getDashboard);
router.get('/sales', authorize(MODULES.REPORTS, 'read'), validate(salesReportSchema, 'query'), getSalesReport);
router.get('/inventory', authorize(MODULES.REPORTS, 'read'), validate(inventoryReportSchema, 'query'), getInventoryReport);

export default router;
