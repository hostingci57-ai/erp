// ============================================================================
// Nebim V3 ERP - Colors Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createColorSchema, updateColorSchema, listColorsSchema, colorCodeParamSchema } from './colors.schema';
import { listColors, getColor, createColor, updateColor, deleteColor } from './colors.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.ITEMS, 'read'), validate(listColorsSchema, 'query'), listColors);
router.get('/:code', authorize(MODULES.ITEMS, 'read'), validate(colorCodeParamSchema, 'params'), getColor);
router.post('/', authorize(MODULES.ITEMS, 'create'), validate(createColorSchema), createColor);
router.put('/:code', authorize(MODULES.ITEMS, 'update'), validate(colorCodeParamSchema, 'params'), validate(updateColorSchema), updateColor);
router.delete('/:code', authorize(MODULES.ITEMS, 'delete'), validate(colorCodeParamSchema, 'params'), deleteColor);

export default router;
