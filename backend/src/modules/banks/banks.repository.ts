// ============================================================================
// Nebim V3 ERP - Banks Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface BankFilters {
  companyId: number;
  search?: string;
  bankTransTypeCode?: number;
  currAccId?: number;
  dateFrom?: Date;
  dateTo?: Date;
  docCurrencyCode?: string;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class BanksRepository {
  private buildWhere(filters: BankFilters): Prisma.BankHeaderWhereInput {
    const where: Prisma.BankHeaderWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { bankTransNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { documentNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.bankTransTypeCode !== undefined) {
      where.bankTransTypeCode = filters.bankTransTypeCode;
    }

    if (filters.currAccId !== undefined) {
      where.lines = { some: { currAccId: filters.currAccId } };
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
    filters: BankFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.bankHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          bankTransTypeCode: true,
          bankTransNumber: true,
          documentDate: true,
          documentNumber: true,
          refNumber: true,
          description: true,
          docCurrencyCode: true,
          exchangeRate: true,
          isPostingJournal: true,
          createdAt: true,
          updatedAt: true,
          store: {
            select: { id: true, storeCode: true, storeName: true },
          },
          _count: { select: { lines: true } },
        },
      }),
      prisma.bankHeader.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.bankHeader.findFirst({
      where: { id, companyId },
      include: {
        store: {
          select: { id: true, storeCode: true, storeName: true },
        },
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: {
            bankCurrAcc: {
              select: { id: true, currAccCode: true, currAccDescription: true },
            },
            currAcc: {
              select: { id: true, currAccCode: true, currAccDescription: true },
            },
            glAccount: {
              select: { id: true, glAccCode: true, glAccName: true },
            },
          },
        },
      },
    });
  }

  async create(
    headerData: Prisma.BankHeaderCreateInput,
    linesData: Prisma.BankLineCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const header = await tx.bankHeader.create({
        data: headerData,
        select: { id: true, bankTransNumber: true },
      });

      if (linesData.length > 0) {
        const lines = linesData.map((l) => ({ ...l, bankHeaderId: header.id }));
        await tx.bankLine.createMany({ data: lines });
      }

      return tx.bankHeader.findFirst({
        where: { id: header.id },
        include: {
          lines: {
            orderBy: { sortOrder: 'asc' },
            include: {
              bankCurrAcc: {
                select: { id: true, currAccCode: true, currAccDescription: true },
              },
              currAcc: {
                select: { id: true, currAccCode: true, currAccDescription: true },
              },
              glAccount: {
                select: { id: true, glAccCode: true, glAccName: true },
              },
            },
          },
        },
      });
    });
  }

  async update(
    id: string,
    companyId: number,
    data: Prisma.BankHeaderUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.bankHeader.updateMany({
      where: { id, companyId },
      data,
    });
    return this.findById(id, companyId);
  }

  async softDelete(id: string, companyId: number): Promise<void> {
    await prisma.bankHeader.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  async addLine(lineData: Prisma.BankLineCreateManyInput): Promise<unknown> {
    return prisma.bankLine.create({
      data: lineData as Prisma.BankLineUncheckedCreateInput,
      include: {
        bankCurrAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        currAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        glAccount: {
          select: { id: true, glAccCode: true, glAccName: true },
        },
      },
    });
  }

  async updateLine(
    lineId: string,
    data: Prisma.BankLineUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.bankLine.updateMany({ where: { id: lineId }, data });
    return prisma.bankLine.findFirst({
      where: { id: lineId },
      include: {
        bankCurrAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        currAcc: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        glAccount: {
          select: { id: true, glAccCode: true, glAccName: true },
        },
      },
    });
  }

  async deleteLine(lineId: string): Promise<void> {
    await prisma.bankLine.delete({ where: { id: lineId } });
  }

  async findLineById(lineId: string): Promise<unknown | null> {
    return prisma.bankLine.findFirst({
      where: { id: lineId },
      include: {
        bankHeader: { select: { id: true, companyId: true } },
      },
    });
  }

  async findByTransNumber(transNumber: string, companyId: number): Promise<unknown | null> {
    return prisma.bankHeader.findFirst({
      where: { bankTransNumber: transNumber, companyId },
      select: { id: true, bankTransNumber: true },
    });
  }

  async getNextSortOrder(bankHeaderId: string): Promise<number> {
    const maxLine = await prisma.bankLine.findFirst({
      where: { bankHeaderId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    return (maxLine?.sortOrder ?? 0) + 1;
  }
}

export const banksRepository = new BanksRepository();
