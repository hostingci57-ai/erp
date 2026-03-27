// ============================================================================
// Nebim V3 ERP - Pickings Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createPickingSchema, updatePickingSchema, listPickingsSchema, pickingIdParamSchema } from './pickings.schema';
import { listPickings, getPicking, createPicking, updatePicking, deletePicking, confirmPicking } from './pickings.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.WAREHOUSE, 'read'), validate(listPickingsSchema, 'query'), listPickings);
router.get('/:id', authorize(MODULES.WAREHOUSE, 'read'), validate(pickingIdParamSchema, 'params'), getPicking);
router.post('/', authorize(MODULES.WAREHOUSE, 'create'), validate(createPickingSchema), createPicking);
router.put('/:id', authorize(MODULES.WAREHOUSE, 'update'), validate(pickingIdParamSchema, 'params'), validate(updatePickingSchema), updatePicking);
router.delete('/:id', authorize(MODULES.WAREHOUSE, 'delete'), validate(pickingIdParamSchema, 'params'), deletePicking);

router.post('/:id/confirm', authorize(MODULES.WAREHOUSE, 'approve'), validate(pickingIdParamSchema, 'params'), confirmPicking);

export default router;
