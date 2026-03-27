import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { requisitionsService } from './requisitions.service';
import { CreateRequisitionInput, UpdateRequisitionInput, ListRequisitionsInput } from './requisitions.schema';
export async function listRequisitions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); const r = await requisitionsService.getAll(req.companyId, req.query as unknown as ListRequisitionsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Requisitions retrieved'); } catch (e) { next(e); } }
export async function getRequisition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await requisitionsService.getById(req.params.id, req.companyId), 'Requisition retrieved'); } catch (e) { next(e); } }
export async function createRequisition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendCreated(res, await requisitionsService.create(req.companyId, req.body as CreateRequisitionInput), 'Requisition created'); } catch (e) { next(e); } }
export async function updateRequisition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await requisitionsService.update(req.params.id, req.companyId, req.body as UpdateRequisitionInput), 'Requisition updated'); } catch (e) { next(e); } }
export async function deleteRequisition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); await requisitionsService.delete(req.params.id, req.companyId); sendNoContent(res); } catch (e) { next(e); } }
