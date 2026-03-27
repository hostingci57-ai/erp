import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { discountOffersRepository } from './discount-offers.repository';
import { CreateDiscountOfferInput, UpdateDiscountOfferInput, ListDiscountOffersInput } from './discount-offers.schema';
export class DiscountOffersService {
  async getAll(q: ListDiscountOffersInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await discountOffersRepository.findAll(p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getById(id: number) { const d = await discountOffersRepository.findById(id); if (!d) throw new NotFoundError('Discount Offer', id); return d; }
  async create(input: CreateDiscountOfferInput) { const e = await discountOffersRepository.findByCode(input.discountOfferCode); if (e) throw new ConflictError(`Discount offer '${input.discountOfferCode}' already exists`); return discountOffersRepository.create(input); }
  async update(id: number, input: UpdateDiscountOfferInput) { await this.getById(id); return discountOffersRepository.update(id, input); }
  async delete(id: number) { await this.getById(id); await discountOffersRepository.delete(id); }
}
export const discountOffersService = new DiscountOffersService();
