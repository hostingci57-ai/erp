// ============================================================================
// Nebim V3 ERP - Dimensions Module: Service Layer
// ============================================================================

import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { dimensionsRepository } from './dimensions.repository';
import { CreateDim1Input, UpdateDim1Input, CreateDim2Input, UpdateDim2Input, CreateDim3Input, UpdateDim3Input, ListDimensionsInput } from './dimensions.schema';

export class DimensionsService {
  // --- Dim1 ---
  async getAllDim1(q: ListDimensionsInput) {
    const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder };
    const { data, total } = await dimensionsRepository.findAllDim1(p, q.search);
    return { data, total, page: q.page, limit: q.limit };
  }
  async getDim1ByCode(code: string) { const d = await dimensionsRepository.findDim1ByCode(code); if (!d) throw new NotFoundError('ItemDim1', code); return d; }
  async createDim1(input: CreateDim1Input) { const e = await dimensionsRepository.findDim1ByCode(input.itemDim1Code); if (e) throw new ConflictError(`ItemDim1 '${input.itemDim1Code}' already exists`); return dimensionsRepository.createDim1(input); }
  async updateDim1(code: string, input: UpdateDim1Input) { await this.getDim1ByCode(code); return dimensionsRepository.updateDim1(code, input); }
  async deleteDim1(code: string) { await this.getDim1ByCode(code); await dimensionsRepository.deleteDim1(code); }

  // --- Dim2 ---
  async getAllDim2(q: ListDimensionsInput) {
    const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder };
    const { data, total } = await dimensionsRepository.findAllDim2(p, q.search);
    return { data, total, page: q.page, limit: q.limit };
  }
  async getDim2ByCode(code: string) { const d = await dimensionsRepository.findDim2ByCode(code); if (!d) throw new NotFoundError('ItemDim2', code); return d; }
  async createDim2(input: CreateDim2Input) { const e = await dimensionsRepository.findDim2ByCode(input.itemDim2Code); if (e) throw new ConflictError(`ItemDim2 '${input.itemDim2Code}' already exists`); return dimensionsRepository.createDim2(input); }
  async updateDim2(code: string, input: UpdateDim2Input) { await this.getDim2ByCode(code); return dimensionsRepository.updateDim2(code, input); }
  async deleteDim2(code: string) { await this.getDim2ByCode(code); await dimensionsRepository.deleteDim2(code); }

  // --- Dim3 ---
  async getAllDim3(q: ListDimensionsInput) {
    const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder };
    const { data, total } = await dimensionsRepository.findAllDim3(p, q.search);
    return { data, total, page: q.page, limit: q.limit };
  }
  async getDim3ByCode(code: string) { const d = await dimensionsRepository.findDim3ByCode(code); if (!d) throw new NotFoundError('ItemDim3', code); return d; }
  async createDim3(input: CreateDim3Input) { const e = await dimensionsRepository.findDim3ByCode(input.itemDim3Code); if (e) throw new ConflictError(`ItemDim3 '${input.itemDim3Code}' already exists`); return dimensionsRepository.createDim3(input); }
  async updateDim3(code: string, input: UpdateDim3Input) { await this.getDim3ByCode(code); return dimensionsRepository.updateDim3(code, input); }
  async deleteDim3(code: string) { await this.getDim3ByCode(code); await dimensionsRepository.deleteDim3(code); }
}

export const dimensionsService = new DimensionsService();
