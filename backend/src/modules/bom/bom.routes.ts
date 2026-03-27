import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createBomTemplateSchema, updateBomTemplateSchema, listBomTemplatesSchema, bomTemplateCodeParamSchema, createBomSchema, updateBomSchema, listBomsSchema, bomCodeParamSchema } from './bom.schema';
import { listBomTemplates, getBomTemplate, createBomTemplate, updateBomTemplate, deleteBomTemplate, listBoms, getBom, createBom, updateBom, deleteBom } from './bom.controller';

const router = Router();
router.use(authenticate, companyContext);

// Templates
router.get('/templates', authorize(MODULES.ITEMS, 'read'), validate(listBomTemplatesSchema, 'query'), listBomTemplates);
router.get('/templates/:code', authorize(MODULES.ITEMS, 'read'), validate(bomTemplateCodeParamSchema, 'params'), getBomTemplate);
router.post('/templates', authorize(MODULES.ITEMS, 'create'), validate(createBomTemplateSchema), createBomTemplate);
router.put('/templates/:code', authorize(MODULES.ITEMS, 'update'), validate(bomTemplateCodeParamSchema, 'params'), validate(updateBomTemplateSchema), updateBomTemplate);
router.delete('/templates/:code', authorize(MODULES.ITEMS, 'delete'), validate(bomTemplateCodeParamSchema, 'params'), deleteBomTemplate);

// BOMs
router.get('/', authorize(MODULES.ITEMS, 'read'), validate(listBomsSchema, 'query'), listBoms);
router.get('/:code', authorize(MODULES.ITEMS, 'read'), validate(bomCodeParamSchema, 'params'), getBom);
router.post('/', authorize(MODULES.ITEMS, 'create'), validate(createBomSchema), createBom);
router.put('/:code', authorize(MODULES.ITEMS, 'update'), validate(bomCodeParamSchema, 'params'), validate(updateBomSchema), updateBom);
router.delete('/:code', authorize(MODULES.ITEMS, 'delete'), validate(bomCodeParamSchema, 'params'), deleteBom);

export default router;
