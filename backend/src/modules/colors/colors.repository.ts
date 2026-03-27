// ============================================================================
// Nebim V3 ERP - Colors Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class ColorsRepository {
  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ColorWhereInput = {};
    if (search) {
      where.OR = [
        { colorCode: { contains: search, mode: 'insensitive' } },
        { colorName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.color.findMany({ where, skip, take, orderBy }),
      prisma.color.count({ where }),
    ]);
    return { data, total };
  }

  async findByCode(code: string): Promise<unknown | null> {
    return prisma.color.findFirst({ where: { colorCode: code } });
  }

  async create(data: Prisma.ColorCreateInput): Promise<unknown> {
    return prisma.color.create({ data });
  }

  async update(code: string, data: Prisma.ColorUpdateInput): Promise<unknown> {
    return prisma.color.update({ where: { colorCode: code }, data });
  }

  async delete(code: string): Promise<void> {
    await prisma.color.delete({ where: { colorCode: code } });
  }
}

export const colorsRepository = new ColorsRepository();
