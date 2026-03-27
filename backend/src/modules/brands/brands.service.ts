import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { brandsRepository } from './brands.repository';
import { CreateBrandInput, UpdateBrandInput, ListBrandsInput } from './brands.schema';

export class BrandsService {
  async getAll(q: ListBrandsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await brandsRepository.findAll(p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getByCode(brandCode: string, productTypeCode: number) { const b = await brandsRepository.findByCode(brandCode, productTypeCode); if (!b) throw new NotFoundError('Brand', brandCode); return b; }
  async create(input: CreateBrandInput) { const e = await brandsRepository.findByCode(input.brandCode, input.productTypeCode); if (e) throw new ConflictError(`Brand '${input.brandCode}' already exists`); return brandsRepository.create(input); }
  async update(brandCode: string, productTypeCode: number, input: UpdateBrandInput) { await this.getByCode(brandCode, productTypeCode); return brandsRepository.update(brandCode, productTypeCode, input); }
  async delete(brandCode: string, productTypeCode: number) { await this.getByCode(brandCode, productTypeCode); await brandsRepository.delete(brandCode, productTypeCode); }
}
export const brandsService = new BrandsService();
