// ============================================================================
// Nebim V3 ERP - Dimensions Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { dimensionsService } from './dimensions.service';
import { CreateDim1Input, UpdateDim1Input, CreateDim2Input, UpdateDim2Input, CreateDim3Input, UpdateDim3Input, ListDimensionsInput } from './dimensions.schema';

// Dim1
export async function listDim1(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await dimensionsService.getAllDim1(req.query as unknown as ListDimensionsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Dim1 retrieved'); } catch (e) { next(e); } }
export async function getDim1(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.getDim1ByCode(req.params.code), 'Dim1 retrieved'); } catch (e) { next(e); } }
export async function createDim1(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await dimensionsService.createDim1(req.body as CreateDim1Input), 'Dim1 created'); } catch (e) { next(e); } }
export async function updateDim1(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.updateDim1(req.params.code, req.body as UpdateDim1Input), 'Dim1 updated'); } catch (e) { next(e); } }
export async function deleteDim1(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await dimensionsService.deleteDim1(req.params.code); sendNoContent(res); } catch (e) { next(e); } }

// Dim2
export async function listDim2(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await dimensionsService.getAllDim2(req.query as unknown as ListDimensionsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Dim2 retrieved'); } catch (e) { next(e); } }
export async function getDim2(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.getDim2ByCode(req.params.code), 'Dim2 retrieved'); } catch (e) { next(e); } }
export async function createDim2(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await dimensionsService.createDim2(req.body as CreateDim2Input), 'Dim2 created'); } catch (e) { next(e); } }
export async function updateDim2(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.updateDim2(req.params.code, req.body as UpdateDim2Input), 'Dim2 updated'); } catch (e) { next(e); } }
export async function deleteDim2(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await dimensionsService.deleteDim2(req.params.code); sendNoContent(res); } catch (e) { next(e); } }

// Dim3
export async function listDim3(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await dimensionsService.getAllDim3(req.query as unknown as ListDimensionsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Dim3 retrieved'); } catch (e) { next(e); } }
export async function getDim3(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.getDim3ByCode(req.params.code), 'Dim3 retrieved'); } catch (e) { next(e); } }
export async function createDim3(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await dimensionsService.createDim3(req.body as CreateDim3Input), 'Dim3 created'); } catch (e) { next(e); } }
export async function updateDim3(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await dimensionsService.updateDim3(req.params.code, req.body as UpdateDim3Input), 'Dim3 updated'); } catch (e) { next(e); } }
export async function deleteDim3(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await dimensionsService.deleteDim3(req.params.code); sendNoContent(res); } catch (e) { next(e); } }
