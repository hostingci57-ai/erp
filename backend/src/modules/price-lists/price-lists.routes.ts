// ============================================================================
// Nebim V3 ERP - Price Lists Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createPriceListSchema, updatePriceListSchema, listPriceListsSchema, priceListIdParamSchema } from './price-lists.schema';
import { listPriceLists, getPriceList, createPriceList, updatePriceList, deletePriceList, confirmPriceList } from './price-lists.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.ITEMS, 'read'), validate(listPriceListsSchema, 'query'), listPriceLists);
router.get('/:id', authorize(MODULES.ITEMS, 'read'), validate(priceListIdParamSchema, 'params'), getPriceList);
router.post('/', authorize(MODULES.ITEMS, 'create'), validate(createPriceListSchema), createPriceList);
router.put('/:id', authorize(MODULES.ITEMS, 'update'), validate(priceListIdParamSchema, 'params'), validate(updatePriceListSchema), updatePriceList);
router.delete('/:id', authorize(MODULES.ITEMS, 'delete'), validate(priceListIdParamSchema, 'params'), deletePriceList);

router.post('/:id/confirm', authorize(MODULES.ITEMS, 'approve'), validate(priceListIdParamSchema, 'params'), confirmPriceList);

export default router;
