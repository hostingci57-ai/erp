import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { unitsService } from './units.service';
import { CreateUnitInput, UpdateUnitInput, ListUnitsInput } from './units.schema';
export async function listUnits(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await unitsService.getAll(req.query as unknown as ListUnitsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Units retrieved'); } catch (e) { next(e); } }
export async function getUnit(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await unitsService.getByCode(req.params.code), 'Unit retrieved'); } catch (e) { next(e); } }
export async function createUnit(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await unitsService.create(req.body as CreateUnitInput), 'Unit created'); } catch (e) { next(e); } }
export async function updateUnit(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await unitsService.update(req.params.code, req.body as UpdateUnitInput), 'Unit updated'); } catch (e) { next(e); } }
export async function deleteUnit(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await unitsService.delete(req.params.code); sendNoContent(res); } catch (e) { next(e); } }
