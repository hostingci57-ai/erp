import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { proposalsService } from './proposals.service';
import { CreateProposalInput, UpdateProposalInput, ListProposalsInput } from './proposals.schema';
export async function listProposals(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); const r = await proposalsService.getAll(req.companyId, req.query as unknown as ListProposalsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Proposals retrieved'); } catch (e) { next(e); } }
export async function getProposal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await proposalsService.getById(req.params.id, req.companyId), 'Proposal retrieved'); } catch (e) { next(e); } }
export async function createProposal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendCreated(res, await proposalsService.create(req.companyId, req.body as CreateProposalInput), 'Proposal created'); } catch (e) { next(e); } }
export async function updateProposal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await proposalsService.update(req.params.id, req.companyId, req.body as UpdateProposalInput), 'Proposal updated'); } catch (e) { next(e); } }
export async function deleteProposal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); await proposalsService.delete(req.params.id, req.companyId); sendNoContent(res); } catch (e) { next(e); } }
