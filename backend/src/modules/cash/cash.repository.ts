// ============================================================================
// Nebim V3 ERP - Cash Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CashFilters {
  companyId: number;
  search?: string;
  cashTransTypeCode?: number;
  cashCurrAccId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  docCurrencyCode?: string;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class CashRepository {
  private buildWhere(filters: CashFilters): Prisma.CashHeaderWhereInput {
    const where: Prisma.CashHeaderWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { cashTransNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { documentNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.cashTransTypeCode !== undefined) {
      where.cashTransTypeCode = filters.cashTransTypeCode;
    }

    if (filters.cashCurrAccId !== undefined) {
      where.cashCurrAccId = filters.cashCurrAccId;
    }

    if (filters.docCurrencyCode) {
      where.docCurrencyCode = filters.docCurrencyCode;
    }

    if (filters.dateFrom || filters.dateTo) {
      where.documentDate = {};
      if (filters.dateFrom) {
        (where.documentDate as Prisma.DateTimeFilter).gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        (where.documentDate as Prisma.DateTimeFilter).lte = filters.dateTo;
      }
    }

    return where;
  }

  async findAll(
    filters: CashFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.cashHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          cashTransTypeCode: true,
          cashTransNumber: true,
          documentDate: true,
          documentNumber: true,
          description: true,
          docCurrencyCode: true,
          exchangeRate: true,
          isPostingJournal: true,
          createdAt: true,
          updatedAt: true,
          cashCurrAcc: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
          store: {
            select: { id: true, storeCode: true, storeName: true },
          },
        },
      }),
      prisma.cashHeader.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.cashHeader.findFirst({
      where: { id, companyId },
      include: {
        cashCurrAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        store: {
          select: { id: true, storeCode: true, storeName: true },
        },
        office: {
          select: { id: true, officeCode: true, officeName: true },
        },
      },
    });
  }

  async create(data: Prisma.CashHeaderCreateInput): Promise<unknown> {
    return prisma.cashHeader.create({
      data,
      include: {
        cashCurrAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        store: {
          select: { id: true, storeCode: true, storeName: true },
        },
      },
    });
  }

  async update(
    id: string,
    companyId: number,
    data: Prisma.CashHeaderUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.cashHeader.updateMany({
      where: { id, companyId },
      data,
    });
    return this.findById(id, companyId);
  }

  async softDelete(id: string, companyId: number): Promise<void> {
    await prisma.cashHeader.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  async findByTransNumber(transNumber: string, companyId: number): Promise<unknown | null> {
    return prisma.cashHeader.findFirst({
      where: { cashTransNumber: transNumber, companyId },
      select: { id: true, cashTransNumber: true },
    });
  }
}

export const cashRepository = new CashRepository();
