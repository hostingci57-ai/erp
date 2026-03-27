import { NotFoundError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { exchangeRatesRepository } from './exchange-rates.repository';
import { CreateExchangeRateInput, UpdateExchangeRateInput, ListExchangeRatesInput } from './exchange-rates.schema';
export class ExchangeRatesService {
  async getAll(q: ListExchangeRatesInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await exchangeRatesRepository.findAll(p, q.currencyCode, q.dateFrom, q.dateTo); return { data, total, page: q.page, limit: q.limit }; }
  async getById(id: number) { const r = await exchangeRatesRepository.findById(id); if (!r) throw new NotFoundError('Exchange Rate', id); return r; }
  async create(input: CreateExchangeRateInput) { return exchangeRatesRepository.create(input); }
  async update(id: number, input: UpdateExchangeRateInput) { await this.getById(id); return exchangeRatesRepository.update(id, input); }
  async delete(id: number) { await this.getById(id); await exchangeRatesRepository.delete(id); }
}
export const exchangeRatesService = new ExchangeRatesService();
