// ============================================================================
// Nebim V3 ERP - Payroll Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export interface PayrollFilters {
  companyId: number;
  validYear?: number;
  validMonth?: number;
  isCompleted?: boolean;
}

export class PayrollRepository {
  private buildWhere(filters: PayrollFilters): Prisma.PayrollHeaderWhereInput {
    const where: Prisma.PayrollHeaderWhereInput = { companyId: filters.companyId };
    if (filters.validYear !== undefined) where.validYear = filters.validYear;
    if (filters.validMonth !== undefined) where.validMonth = filters.validMonth;
    if (filters.isCompleted !== undefined) where.isCompleted = filters.isCompleted;
    return where;
  }

  async findAll(filters: PayrollFilters, pagination: PaginationParams): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.payrollHeader.findMany({
        where, skip, take, orderBy,
        select: {
          id: true, validYear: true, validMonth: true, payrollTypeCode: true,
          docCurrencyCode: true, description: true, isCompleted: true, isLocked: true,
          createdAt: true,
          workplace: { select: { id: true, workplaceCode: true, workplaceName: true } },
          _count: { select: { lines: true } },
        },
      }),
      prisma.payrollHeader.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.payrollHeader.findFirst({
      where: { id, companyId },
      include: {
        workplace: { select: { id: true, workplaceCode: true, workplaceName: true } },
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: {
            employee: { select: { id: true, currAccCode: true, currAccDescription: true } },
          },
        },
      },
    });
  }

  async create(headerData: Prisma.PayrollHeaderUncheckedCreateInput, linesData: Prisma.PayrollLineCreateManyInput[]): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const header = await tx.payrollHeader.create({ data: headerData, select: { id: true } });
      if (linesData.length > 0) {
        const lines = linesData.map((l) => ({ ...l, payrollHeaderId: header.id }));
        await tx.payrollLine.createMany({ data: lines });
      }
      return tx.payrollHeader.findFirst({
        where: { id: header.id },
        include: {
          workplace: { select: { id: true, workplaceCode: true, workplaceName: true } },
          lines: { orderBy: { sortOrder: 'asc' }, include: { employee: { select: { id: true, currAccCode: true, currAccDescription: true } } } },
        },
      });
    });
  }

  async update(id: string, companyId: number, data: Prisma.PayrollHeaderUpdateManyMutationInput): Promise<unknown> {
    await prisma.payrollHeader.updateMany({ where: { id, companyId }, data });
    return this.findById(id, companyId);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.payrollLine.deleteMany({ where: { payrollHeaderId: id } });
      await tx.payrollHeader.deleteMany({ where: { id, companyId } });
    });
  }

  async finalize(id: string, companyId: number): Promise<unknown> {
    await prisma.payrollHeader.updateMany({
      where: { id, companyId },
      data: { isCompleted: true, isLocked: true },
    });
    return this.findById(id, companyId);
  }
}

export const payrollRepository = new PayrollRepository();
