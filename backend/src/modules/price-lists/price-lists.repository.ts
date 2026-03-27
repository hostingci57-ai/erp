// ============================================================================
// Nebim V3 ERP - Price Lists Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export interface PriceListFilters {
  companyId?: number;
  search?: string;
  isConfirmed?: boolean;
  docCurrencyCode?: string;
}

export class PriceListsRepository {
  private buildWhere(filters: PriceListFilters): Prisma.PriceListHeaderWhereInput {
    const where: Prisma.PriceListHeaderWhereInput = {};
    if (filters.companyId !== undefined) where.companyId = filters.companyId;
    if (filters.search) {
      where.OR = [
        { priceListNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isConfirmed !== undefined) where.isConfirmed = filters.isConfirmed;
    if (filters.docCurrencyCode) where.docCurrencyCode = filters.docCurrencyCode;
    return where;
  }

  async findAll(filters: PriceListFilters, pagination: PaginationParams): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.priceListHeader.findMany({
        where, skip, take, orderBy,
        select: {
          id: true, priceListNumber: true, priceListDate: true, validDate: true,
          description: true, docCurrencyCode: true, isTaxIncluded: true,
          priceGroupCode: true, isConfirmed: true, createdAt: true,
          _count: { select: { lines: true } },
        },
      }),
      prisma.priceListHeader.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: string, companyId?: number): Promise<unknown | null> {
    const where: Prisma.PriceListHeaderWhereInput = { id };
    if (companyId !== undefined) where.companyId = companyId;
    return prisma.priceListHeader.findFirst({
      where,
      include: {
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: {
            item: { select: { id: true, itemCode: true, itemName: true } },
            unit: { select: { unitCode: true, unitName: true } },
          },
        },
      },
    });
  }

  async create(headerData: Prisma.PriceListHeaderUncheckedCreateInput, linesData: Prisma.PriceListLineCreateManyInput[]): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const header = await tx.priceListHeader.create({ data: headerData, select: { id: true, priceListNumber: true } });
      if (linesData.length > 0) {
        const lines = linesData.map((l) => ({ ...l, priceListHeaderId: header.id }));
        await tx.priceListLine.createMany({ data: lines });
      }
      return tx.priceListHeader.findFirst({
        where: { id: header.id },
        include: { lines: { orderBy: { sortOrder: 'asc' }, include: { item: { select: { id: true, itemCode: true, itemName: true } } } } },
      });
    });
  }

  async update(id: string, data: Prisma.PriceListHeaderUpdateInput): Promise<unknown> {
    return prisma.priceListHeader.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.priceListHeader.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async confirm(id: string): Promise<unknown> {
    return prisma.priceListHeader.update({ where: { id }, data: { isConfirmed: true } });
  }
}

export const priceListsRepository = new PriceListsRepository();
