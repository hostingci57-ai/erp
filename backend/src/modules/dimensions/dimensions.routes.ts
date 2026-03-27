// ============================================================================
// Nebim V3 ERP - Dimensions Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createDim1Schema, updateDim1Schema, createDim2Schema, updateDim2Schema, createDim3Schema, updateDim3Schema, listDimensionsSchema, dimCodeParamSchema } from './dimensions.schema';
import { listDim1, getDim1, createDim1, updateDim1, deleteDim1, listDim2, getDim2, createDim2, updateDim2, deleteDim2, listDim3, getDim3, createDim3, updateDim3, deleteDim3 } from './dimensions.controller';

const router = Router();
router.use(authenticate, companyContext);

// Dim1
router.get('/dim1', authorize(MODULES.ITEMS, 'read'), validate(listDimensionsSchema, 'query'), listDim1);
router.get('/dim1/:code', authorize(MODULES.ITEMS, 'read'), validate(dimCodeParamSchema, 'params'), getDim1);
router.post('/dim1', authorize(MODULES.ITEMS, 'create'), validate(createDim1Schema), createDim1);
router.put('/dim1/:code', authorize(MODULES.ITEMS, 'update'), validate(dimCodeParamSchema, 'params'), validate(updateDim1Schema), updateDim1);
router.delete('/dim1/:code', authorize(MODULES.ITEMS, 'delete'), validate(dimCodeParamSchema, 'params'), deleteDim1);

// Dim2
router.get('/dim2', authorize(MODULES.ITEMS, 'read'), validate(listDimensionsSchema, 'query'), listDim2);
router.get('/dim2/:code', authorize(MODULES.ITEMS, 'read'), validate(dimCodeParamSchema, 'params'), getDim2);
router.post('/dim2', authorize(MODULES.ITEMS, 'create'), validate(createDim2Schema), createDim2);
router.put('/dim2/:code', authorize(MODULES.ITEMS, 'update'), validate(dimCodeParamSchema, 'params'), validate(updateDim2Schema), updateDim2);
router.delete('/dim2/:code', authorize(MODULES.ITEMS, 'delete'), validate(dimCodeParamSchema, 'params'), deleteDim2);

// Dim3
router.get('/dim3', authorize(MODULES.ITEMS, 'read'), validate(listDimensionsSchema, 'query'), listDim3);
router.get('/dim3/:code', authorize(MODULES.ITEMS, 'read'), validate(dimCodeParamSchema, 'params'), getDim3);
router.post('/dim3', authorize(MODULES.ITEMS, 'create'), validate(createDim3Schema), createDim3);
router.put('/dim3/:code', authorize(MODULES.ITEMS, 'update'), validate(dimCodeParamSchema, 'params'), validate(updateDim3Schema), updateDim3);
router.delete('/dim3/:code', authorize(MODULES.ITEMS, 'delete'), validate(dimCodeParamSchema, 'params'), deleteDim3);

export default router;
