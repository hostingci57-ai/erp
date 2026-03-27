import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createBrandSchema, updateBrandSchema, listBrandsSchema } from './brands.schema';
import { listBrands, getBrand, createBrand, updateBrand, deleteBrand } from './brands.controller';

const router = Router();
router.use(authenticate, companyContext);
router.get('/', authorize(MODULES.ITEMS, 'read'), validate(listBrandsSchema, 'query'), listBrands);
router.get('/:brandCode/:productTypeCode', authorize(MODULES.ITEMS, 'read'), getBrand);
router.post('/', authorize(MODULES.ITEMS, 'create'), validate(createBrandSchema), createBrand);
router.put('/:brandCode/:productTypeCode', authorize(MODULES.ITEMS, 'update'), validate(updateBrandSchema), updateBrand);
router.delete('/:brandCode/:productTypeCode', authorize(MODULES.ITEMS, 'delete'), deleteBrand);
export default router;
