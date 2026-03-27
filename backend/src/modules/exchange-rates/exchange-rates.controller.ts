import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { exchangeRatesService } from './exchange-rates.service';
import { CreateExchangeRateInput, UpdateExchangeRateInput, ListExchangeRatesInput } from './exchange-rates.schema';
export async function listExchangeRates(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { const r = await exchangeRatesService.getAll(req.query as unknown as ListExchangeRatesInput); sendPaginated(res, r.data, r.total, r.page, r.limit, 'Exchange rates retrieved'); } catch (e) { next(e); } }
export async function getExchangeRate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await exchangeRatesService.getById(Number(req.params.id)), 'Exchange rate retrieved'); } catch (e) { next(e); } }
export async function createExchangeRate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendCreated(res, await exchangeRatesService.create(req.body as CreateExchangeRateInput), 'Exchange rate created'); } catch (e) { next(e); } }
export async function updateExchangeRate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { sendSuccess(res, await exchangeRatesService.update(Number(req.params.id), req.body as UpdateExchangeRateInput), 'Exchange rate updated'); } catch (e) { next(e); } }
export async function deleteExchangeRate(req: AuthRequest, res: Response, next: NextFunction): Promise<void> { try { await exchangeRatesService.delete(Number(req.params.id)); sendNoContent(res); } catch (e) { next(e); } }
