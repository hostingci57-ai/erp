// ============================================================================
// Nebim V3 ERP - Colors Module: Service Layer
// ============================================================================

import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { colorsRepository } from './colors.repository';
import { CreateColorInput, UpdateColorInput, ListColorsInput } from './colors.schema';

export class ColorsService {
  async getAll(query: ListColorsInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await colorsRepository.findAll(pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getByCode(code: string): Promise<unknown> {
    const color = await colorsRepository.findByCode(code);
    if (!color) throw new NotFoundError('Color', code);
    return color;
  }

  async create(input: CreateColorInput): Promise<unknown> {
    const existing = await colorsRepository.findByCode(input.colorCode);
    if (existing) throw new ConflictError(`Color with code '${input.colorCode}' already exists`);
    return colorsRepository.create(input);
  }

  async update(code: string, input: UpdateColorInput): Promise<unknown> {
    await this.getByCode(code);
    return colorsRepository.update(code, input);
  }

  async delete(code: string): Promise<void> {
    await this.getByCode(code);
    await colorsRepository.delete(code);
  }
}

export const colorsService = new ColorsService();
