import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { fixedAssetsRepository } from './fixed-assets.repository';
import { CreateFixedAssetInput, UpdateFixedAssetInput, ListFixedAssetsInput } from './fixed-assets.schema';
export class FixedAssetsService {
  async getAll(companyId: number, q: ListFixedAssetsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await fixedAssetsRepository.findAll(companyId, p, q.search, q.status); return { data, total, page: q.page, limit: q.limit }; }
  async getById(id: number, companyId: number) { const a = await fixedAssetsRepository.findById(id, companyId); if (!a) throw new NotFoundError('Fixed Asset', id); return a; }
  async create(companyId: number, input: CreateFixedAssetInput) { const e = await fixedAssetsRepository.findByCode(input.assetCode); if (e) throw new ConflictError(`Asset '${input.assetCode}' already exists`); return fixedAssetsRepository.create({ companyId, ...input }); }
  async update(id: number, companyId: number, input: UpdateFixedAssetInput) { await this.getById(id, companyId); return fixedAssetsRepository.update(id, companyId, input); }
  async delete(id: number, companyId: number) { await this.getById(id, companyId); await fixedAssetsRepository.softDelete(id, companyId); }
}
export const fixedAssetsService = new FixedAssetsService();
