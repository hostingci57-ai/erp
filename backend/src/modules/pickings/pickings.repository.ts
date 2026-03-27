// ============================================================================
// Nebim V3 ERP - Pickings Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export interface PickingFilters {
  companyId?: number;
  search?: string;
  currAccId?: number;
  warehouseId?: number;
  isConfirmed?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export class PickingsRepository {
  private buildWhere(filters: PickingFilters): Prisma.PickingHeaderWhereInput {
    const where: Prisma.PickingHeaderWhereInput = {};
    if (filters.companyId !== undefined) where.companyId = filters.companyId;

    if (filters.search) {
      where.OR = [
        { pickingNumber: { contains: filters.search, mode: 'insensitive' } },
        { packageNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.currAccId !== undefined) where.currAccId = filters.currAccId;
    if (filters.warehouseId !== undefined) where.warehouseId = filters.warehouseId;
    if (filters.isConfirmed !== undefined) where.isConfirmed = filters.isConfirmed;

    if (filters.dateFrom || filters.dateTo) {
      where.pickingDate = {};
      if (filters.dateFrom) (where.pickingDate as Prisma.DateTimeNullableFilter).gte = filters.dateFrom;
      if (filters.dateTo) (where.pickingDate as Prisma.DateTimeNullableFilter).lte = filters.dateTo;
    }

    return where;
  }

  async findAll(filters: PickingFilters, pagination: PaginationParams): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.pickingHeader.findMany({
        where, skip, take, orderBy,
        select: {
          id: true, pickingTypeCode: true, pickingNumber: true, isReturn: true,
          pickingDate: true, packageNumber: true, isConfirmed: true, createdAt: true,
          currentAccount: { select: { id: true, currAccCode: true, currAccDescription: true } },
          warehouse: { select: { id: true, warehouseCode: true, warehouseName: true } },
          _count: { select: { lines: true } },
        },
      }),
      prisma.pickingHeader.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string, companyId?: number): Promise<unknown | null> {
    const where: Prisma.PickingHeaderWhereInput = { id };
    if (companyId !== undefined) where.companyId = companyId;

    return prisma.pickingHeader.findFirst({
      where,
      include: {
        currentAccount: { select: { id: true, currAccCode: true, currAccDescription: true } },
        warehouse: { select: { id: true, warehouseCode: true, warehouseName: true } },
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: { item: { select: { id: true, itemCode: true, itemName: true } } },
        },
      },
    });
  }

  async create(headerData: Prisma.PickingHeaderUncheckedCreateInput, linesData: Prisma.PickingLineCreateManyInput[]): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const header = await tx.pickingHeader.create({ data: headerData, select: { id: true, pickingNumber: true } });

      if (linesData.length > 0) {
        const lines = linesData.map((l) => ({ ...l, pickingHeaderId: header.id }));
        await tx.pickingLine.createMany({ data: lines });
      }

      return tx.pickingHeader.findFirst({
        where: { id: header.id },
        include: {
          lines: { orderBy: { sortOrder: 'asc' }, include: { item: { select: { id: true, itemCode: true, itemName: true } } } },
        },
      });
    });
  }

  async update(id: string, data: Prisma.PickingHeaderUpdateInput): Promise<unknown> {
    return prisma.pickingHeader.update({ where: { id }, data });
  }

  async softDelete(id: string): Promise<void> {
    await prisma.pickingHeader.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async confirm(id: string, confirmedBy: string): Promise<unknown> {
    return prisma.pickingHeader.update({
      where: { id },
      data: { isConfirmed: true, confirmedBy, confirmedDate: new Date() },
    });
  }

  async findByPickingNumber(pickingNumber: string, companyId?: number): Promise<unknown | null> {
    const where: Prisma.PickingHeaderWhereInput = { pickingNumber };
    if (companyId !== undefined) where.companyId = companyId;
    return prisma.pickingHeader.findFirst({ where, select: { id: true, pickingNumber: true } });
  }
}

export const pickingsRepository = new PickingsRepository();
