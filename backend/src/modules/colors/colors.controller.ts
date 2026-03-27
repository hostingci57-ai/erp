// ============================================================================
// Nebim V3 ERP - Colors Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { colorsService } from './colors.service';
import { CreateColorInput, UpdateColorInput, ListColorsInput } from './colors.schema';

export async function listColors(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { data, total, page, limit } = await colorsService.getAll(req.query as unknown as ListColorsInput);
    sendPaginated(res, data, total, page, limit, 'Colors retrieved');
  } catch (error) { next(error); }
}

export async function getColor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const color = await colorsService.getByCode(req.params.code);
    sendSuccess(res, color, 'Color retrieved');
  } catch (error) { next(error); }
}

export async function createColor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const color = await colorsService.create(req.body as CreateColorInput);
    sendCreated(res, color, 'Color created');
  } catch (error) { next(error); }
}

export async function updateColor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const color = await colorsService.update(req.params.code, req.body as UpdateColorInput);
    sendSuccess(res, color, 'Color updated');
  } catch (error) { next(error); }
}

export async function deleteColor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await colorsService.delete(req.params.code);
    sendNoContent(res);
  } catch (error) { next(error); }
}
