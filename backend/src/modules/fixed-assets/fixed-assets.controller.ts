import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { fixedAssetsService } from './fixed-assets.service';
import { CreateFixedAssetInput, UpdateFixedAssetInput, ListFixedAssetsInput } from './fixed-assets.schema';
export async function listFixedAssets(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); const r = await fixedAssetsService.getAll(req.companyId, req.query as unknown as ListFixedAssetsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Fixed assets retrieved'); } catch (e) { next(e); } }
export async function getFixedAsset(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await fixedAssetsService.getById(Number(req.params.id), req.companyId), 'Fixed asset retrieved'); } catch (e) { next(e); } }
export async function createFixedAsset(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendCreated(res, await fixedAssetsService.create(req.companyId, req.body as CreateFixedAssetInput), 'Fixed asset created'); } catch (e) { next(e); } }
export async function updateFixedAsset(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); sendSuccess(res, await fixedAssetsService.update(Number(req.params.id), req.companyId, req.body as UpdateFixedAssetInput), 'Fixed asset updated'); } catch (e) { next(e); } }
export async function deleteFixedAsset(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { if (!req.companyId) throw new ForbiddenError('Company context is required'); await fixedAssetsService.delete(Number(req.params.id), req.companyId); sendNoContent(res); } catch (e) { next(e); } }
