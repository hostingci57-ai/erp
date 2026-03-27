import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { bomService } from './bom.service';
import { CreateBomTemplateInput, UpdateBomTemplateInput, ListBomTemplatesInput, CreateBomInput, UpdateBomInput, ListBomsInput } from './bom.schema';

// Templates
export async function listBomTemplates(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await bomService.getAllTemplates(req.query as unknown as ListBomTemplatesInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'BOM templates retrieved'); } catch (e) { next(e); } }
export async function getBomTemplate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await bomService.getTemplateByCode(req.params.code), 'BOM template retrieved'); } catch (e) { next(e); } }
export async function createBomTemplate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await bomService.createTemplate(req.body as CreateBomTemplateInput), 'BOM template created'); } catch (e) { next(e); } }
export async function updateBomTemplate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await bomService.updateTemplate(req.params.code, req.body as UpdateBomTemplateInput), 'BOM template updated'); } catch (e) { next(e); } }
export async function deleteBomTemplate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await bomService.deleteTemplate(req.params.code); sendNoContent(res); } catch (e) { next(e); } }

// BOMs
export async function listBoms(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await bomService.getAllBoms(req.query as unknown as ListBomsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'BOMs retrieved'); } catch (e) { next(e); } }
export async function getBom(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await bomService.getBomByCode(req.params.code), 'BOM retrieved'); } catch (e) { next(e); } }
export async function createBom(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await bomService.createBom(req.body as CreateBomInput), 'BOM created'); } catch (e) { next(e); } }
export async function updateBom(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await bomService.updateBom(req.params.code, req.body as UpdateBomInput), 'BOM updated'); } catch (e) { next(e); } }
export async function deleteBom(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await bomService.deleteBom(req.params.code); sendNoContent(res); } catch (e) { next(e); } }
