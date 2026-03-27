import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { unitsRepository } from './units.repository';
import { CreateUnitInput, UpdateUnitInput, ListUnitsInput } from './units.schema';
export class UnitsService {
  async getAll(q: ListUnitsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await unitsRepository.findAll(p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getByCode(code: string) { const u = await unitsRepository.findByCode(code); if (!u) throw new NotFoundError('Unit', code); return u; }
  async create(input: CreateUnitInput) { const e = await unitsRepository.findByCode(input.unitCode); if (e) throw new ConflictError(`Unit '${input.unitCode}' already exists`); return unitsRepository.create(input); }
  async update(code: string, input: UpdateUnitInput) { await this.getByCode(code); return unitsRepository.update(code, input); }
  async delete(code: string) { await this.getByCode(code); await unitsRepository.delete(code); }
}
export const unitsService = new UnitsService();
