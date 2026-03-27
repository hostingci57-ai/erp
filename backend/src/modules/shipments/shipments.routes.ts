// ============================================================================
// Nebim V3 ERP - Shipments Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createShipmentSchema, updateShipmentSchema, listShipmentsSchema, shipmentIdParamSchema } from './shipments.schema';
import { listShipments, getShipment, createShipment, updateShipment, deleteShipment, approveTransfer, convertToInvoice } from './shipments.controller';

const router = Router();

router.use(authenticate, companyContext);

// CRUD
router.get('/', authorize(MODULES.SHIPMENTS, 'read'), validate(listShipmentsSchema, 'query'), listShipments);
router.get('/:id', authorize(MODULES.SHIPMENTS, 'read'), validate(shipmentIdParamSchema, 'params'), getShipment);
router.post('/', authorize(MODULES.SHIPMENTS, 'create'), validate(createShipmentSchema), createShipment);
router.put('/:id', authorize(MODULES.SHIPMENTS, 'update'), validate(shipmentIdParamSchema, 'params'), validate(updateShipmentSchema), updateShipment);
router.delete('/:id', authorize(MODULES.SHIPMENTS, 'delete'), validate(shipmentIdParamSchema, 'params'), deleteShipment);

// Actions
router.post('/:id/approve-transfer', authorize(MODULES.SHIPMENTS, 'approve'), validate(shipmentIdParamSchema, 'params'), approveTransfer);
router.post('/:id/convert-to-invoice', authorize(MODULES.SHIPMENTS, 'create'), validate(shipmentIdParamSchema, 'params'), convertToInvoice);

export default router;
