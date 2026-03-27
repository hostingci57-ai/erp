import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { discountOffersService } from './discount-offers.service';
import { CreateDiscountOfferInput, UpdateDiscountOfferInput, ListDiscountOffersInput } from './discount-offers.schema';
export async function listDiscountOffers(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await discountOffersService.getAll(req.query as unknown as ListDiscountOffersInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Discount offers retrieved'); } catch (e) { next(e); } }
export async function getDiscountOffer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await discountOffersService.getById(Number(req.params.id)), 'Discount offer retrieved'); } catch (e) { next(e); } }
export async function createDiscountOffer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await discountOffersService.create(req.body as CreateDiscountOfferInput), 'Discount offer created'); } catch (e) { next(e); } }
export async function updateDiscountOffer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await discountOffersService.update(Number(req.params.id), req.body as UpdateDiscountOfferInput), 'Discount offer updated'); } catch (e) { next(e); } }
export async function deleteDiscountOffer(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await discountOffersService.delete(Number(req.params.id)); sendNoContent(res); } catch (e) { next(e); } }
