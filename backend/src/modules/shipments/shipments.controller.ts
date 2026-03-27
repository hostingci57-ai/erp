// ============================================================================
// Nebim V3 ERP - Shipments Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { shipmentsService } from './shipments.service';
import { CreateShipmentInput, UpdateShipmentInput, ListShipmentsInput } from './shipments.schema';

export async function listShipments(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const query = req.query as unknown as ListShipmentsInput;
    const { data, total, page, limit } = await shipmentsService.getAll(req.companyId, query);
    sendPaginated(res, data, total, page, limit, 'Shipments retrieved');
  } catch (error) { next(error); }
}

export async function getShipment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const shipment = await shipmentsService.getById(req.params.id, req.companyId);
    sendSuccess(res, shipment, 'Shipment retrieved');
  } catch (error) { next(error); }
}

export async function createShipment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const shipment = await shipmentsService.create(req.companyId, req.body as CreateShipmentInput, req.user?.userId);
    sendCreated(res, shipment, 'Shipment created');
  } catch (error) { next(error); }
}

export async function updateShipment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const shipment = await shipmentsService.update(req.params.id, req.companyId, req.body as UpdateShipmentInput, req.user?.userId);
    sendSuccess(res, shipment, 'Shipment updated');
  } catch (error) { next(error); }
}

export async function deleteShipment(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await shipmentsService.delete(req.params.id, req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

export async function approveTransfer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const shipment = await shipmentsService.approveTransfer(req.params.id, req.companyId);
    sendSuccess(res, shipment, 'Transfer approved');
  } catch (error) { next(error); }
}

export async function convertToInvoice(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const result = await shipmentsService.convertToInvoice(req.params.id, req.companyId, req.user?.userId);
    sendSuccess(res, result, 'Shipment converted to invoice');
  } catch (error) { next(error); }
}
