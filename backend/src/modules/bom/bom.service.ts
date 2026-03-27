import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { bomRepository } from './bom.repository';
import { CreateBomTemplateInput, UpdateBomTemplateInput, ListBomTemplatesInput, CreateBomInput, UpdateBomInput, ListBomsInput } from './bom.schema';

export class BomService {
  // Templates
  async getAllTemplates(q: ListBomTemplatesInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await bomRepository.findAllTemplates(p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getTemplateByCode(code: string) { const t = await bomRepository.findTemplateByCode(code); if (!t) throw new NotFoundError('BOM Template', code); return t; }
  async createTemplate(input: CreateBomTemplateInput) { const e = await bomRepository.findTemplateByCode(input.bomTemplateCode); if (e) throw new ConflictError(`BOM Template '${input.bomTemplateCode}' already exists`); return bomRepository.createTemplate(input); }
  async updateTemplate(code: string, input: UpdateBomTemplateInput) { await this.getTemplateByCode(code); return bomRepository.updateTemplate(code, input); }
  async deleteTemplate(code: string) { await this.getTemplateByCode(code); await bomRepository.deleteTemplate(code); }

  // BOMs
  async getAllBoms(q: ListBomsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await bomRepository.findAllBoms(p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getBomByCode(code: string) { const b = await bomRepository.findBomByCode(code); if (!b) throw new NotFoundError('BOM', code); return b; }
  async createBom(input: CreateBomInput) { const e = await bomRepository.findBomByCode(input.bomCode); if (e) throw new ConflictError(`BOM '${input.bomCode}' already exists`); return bomRepository.createBom(input); }
  async updateBom(code: string, input: UpdateBomInput) { await this.getBomByCode(code); return bomRepository.updateBom(code, input); }
  async deleteBom(code: string) { await this.getBomByCode(code); await bomRepository.deleteBom(code); }
}
export const bomService = new BomService();
