// ============================================================================
// Nebim V3 ERP - Cheques Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ChequeFilters {
  companyId?: number;
  search?: string;
  chequeTypeCode?: number;
  currAccId?: number;
  isClosed?: boolean;
  isEndorsed?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

export interface ChequeHeaderFilters {
  companyId?: number;
  search?: string;
  chequeTransTypeCode?: number;
  currAccId?: number;
  dateFrom?: Date;
  dateTo?: Date;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class ChequesRepository {
  // --- Cheque Master ---

  private buildChequeWhere(filters: ChequeFilters): Prisma.ChequeWhereInput {
    const where: Prisma.ChequeWhereInput = {};

    if (filters.companyId !== undefined) where.companyId = filters.companyId;

    if (filters.search) {
      where.OR = [
        { chequeCode: { contains: filters.search, mode: 'insensitive' } },
        { drawer: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.chequeTypeCode !== undefined) where.chequeTypeCode = filters.chequeTypeCode;
    if (filters.currAccId !== undefined) where.currAccId = filters.currAccId;
    if (filters.isClosed !== undefined) where.isClosed = filters.isClosed;
    if (filters.isEndorsed !== undefined) where.isEndorsed = filters.isEndorsed;

    if (filters.dateFrom || filters.dateTo) {
      where.dueDate = {};
      if (filters.dateFrom) (where.dueDate as Prisma.DateTimeNullableFilter).gte = filters.dateFrom;
      if (filters.dateTo) (where.dueDate as Prisma.DateTimeNullableFilter).lte = filters.dateTo;
    }

    return where;
  }

  async findAllCheques(
    filters: ChequeFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildChequeWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.cheque.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          currentAccount: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
        },
      }),
      prisma.cheque.count({ where }),
    ]);

    return { data, total };
  }

  async findChequeById(id: number): Promise<unknown | null> {
    return prisma.cheque.findFirst({
      where: { id },
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async createCheque(data: Prisma.ChequeUncheckedCreateInput): Promise<unknown> {
    return prisma.cheque.create({
      data,
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async updateCheque(id: number, data: Prisma.ChequeUpdateInput): Promise<unknown> {
    return prisma.cheque.update({
      where: { id },
      data,
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async softDeleteCheque(id: number): Promise<void> {
    await prisma.cheque.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  // --- Cheque Transactions (Headers) ---

  private buildHeaderWhere(filters: ChequeHeaderFilters): Prisma.ChequeHeaderWhereInput {
    const where: Prisma.ChequeHeaderWhereInput = {};

    if (filters.companyId !== undefined) where.companyId = filters.companyId;

    if (filters.search) {
      where.OR = [
        { chequeTransNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.chequeTransTypeCode !== undefined) where.chequeTransTypeCode = filters.chequeTransTypeCode;
    if (filters.currAccId !== undefined) where.currAccId = filters.currAccId;

    if (filters.dateFrom || filters.dateTo) {
      where.documentDate = {};
      if (filters.dateFrom) (where.documentDate as Prisma.DateTimeFilter).gte = filters.dateFrom;
      if (filters.dateTo) (where.documentDate as Prisma.DateTimeFilter).lte = filters.dateTo;
    }

    return where;
  }

  async findAllHeaders(
    filters: ChequeHeaderFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildHeaderWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.chequeHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          currentAccount: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
        },
      }),
      prisma.chequeHeader.count({ where }),
    ]);

    return { data, total };
  }

  async findHeaderById(id: string, companyId?: number): Promise<unknown | null> {
    const where: Prisma.ChequeHeaderWhereInput = { id };
    if (companyId !== undefined) where.companyId = companyId;

    return prisma.chequeHeader.findFirst({
      where,
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async createHeader(data: Prisma.ChequeHeaderUncheckedCreateInput): Promise<unknown> {
    return prisma.chequeHeader.create({
      data,
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async updateHeader(
    id: string,
    data: Prisma.ChequeHeaderUpdateInput,
  ): Promise<unknown> {
    return prisma.chequeHeader.update({
      where: { id },
      data,
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
      },
    });
  }

  async softDeleteHeader(id: string): Promise<void> {
    await prisma.chequeHeader.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }
}

export const chequesRepository = new ChequesRepository();
