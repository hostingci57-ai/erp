import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { brandsService } from './brands.service';
import { CreateBrandInput, UpdateBrandInput, ListBrandsInput } from './brands.schema';

export async function listBrands(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await brandsService.getAll(req.query as unknown as ListBrandsInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Brands retrieved'); } catch (e) { next(e); } }
export async function getBrand(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await brandsService.getByCode(req.params.brandCode, Number(req.params.productTypeCode)), 'Brand retrieved'); } catch (e) { next(e); } }
export async function createBrand(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await brandsService.create(req.body as CreateBrandInput), 'Brand created'); } catch (e) { next(e); } }
export async function updateBrand(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await brandsService.update(req.params.brandCode, Number(req.params.productTypeCode), req.body as UpdateBrandInput), 'Brand updated'); } catch (e) { next(e); } }
export async function deleteBrand(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await brandsService.delete(req.params.brandCode, Number(req.params.productTypeCode)); sendNoContent(res); } catch (e) { next(e); } }
