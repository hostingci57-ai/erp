// ============================================================================
// Nebim V3 ERP - GL Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface GlAccountFilters {
  companyId: number;
  search?: string;
  glAccMainCode?: string;
  isBlocked?: boolean;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class GlRepository {
  // --- GL Accounts ---

  private buildGlWhere(filters: GlAccountFilters): Prisma.GlAccountWhereInput {
    const where: Prisma.GlAccountWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { glAccCode: { contains: filters.search, mode: 'insensitive' } },
        { glAccName: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.glAccMainCode) where.glAccMainCode = filters.glAccMainCode;
    if (filters.isBlocked !== undefined) where.isBlocked = filters.isBlocked;

    return where;
  }

  async findAllAccounts(
    filters: GlAccountFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildGlWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.glAccount.findMany({ where, skip, take, orderBy }),
      prisma.glAccount.count({ where }),
    ]);

    return { data, total };
  }

  async findAccountById(id: number, companyId: number): Promise<unknown | null> {
    return prisma.glAccount.findFirst({
      where: { id, companyId },
    });
  }

  async findAccountByCode(glAccCode: string, companyId: number): Promise<unknown | null> {
    return prisma.glAccount.findFirst({
      where: { glAccCode, companyId },
      select: { id: true, glAccCode: true },
    });
  }

  async createAccount(data: Prisma.GlAccountUncheckedCreateInput): Promise<unknown> {
    return prisma.glAccount.create({ data });
  }

  async updateAccount(id: number, companyId: number, data: Prisma.GlAccountUpdateInput): Promise<unknown> {
    await prisma.glAccount.updateMany({ where: { id, companyId }, data });
    return this.findAccountById(id, companyId);
  }

  async softDeleteAccount(id: number, companyId: number): Promise<void> {
    await prisma.glAccount.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  // --- Cost Centers ---

  async findAllCostCenters(
    pagination: PaginationParams,
    search?: string,
  ): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.CostCenterWhereInput = {};
    if (search) {
      where.OR = [
        { costCenterCode: { contains: search, mode: 'insensitive' } },
        { costCenterName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.costCenter.findMany({ where, skip, take, orderBy }),
      prisma.costCenter.count({ where }),
    ]);

    return { data, total };
  }

  async findCostCenterByCode(code: string): Promise<unknown | null> {
    return prisma.costCenter.findFirst({ where: { costCenterCode: code } });
  }

  async createCostCenter(data: Prisma.CostCenterCreateInput): Promise<unknown> {
    return prisma.costCenter.create({ data });
  }

  async updateCostCenter(code: string, data: Prisma.CostCenterUpdateInput): Promise<unknown> {
    return prisma.costCenter.update({ where: { costCenterCode: code }, data });
  }

  async deleteCostCenter(code: string): Promise<void> {
    await prisma.costCenter.delete({ where: { costCenterCode: code } });
  }

  // --- Fiscal Periods ---

  async findAllFiscalPeriods(
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.fiscalPeriod.findMany({ skip, take, orderBy }),
      prisma.fiscalPeriod.count(),
    ]);

    return { data, total };
  }

  async findFiscalPeriodByCode(code: string): Promise<unknown | null> {
    return prisma.fiscalPeriod.findFirst({ where: { fiscalPeriodCode: code } });
  }

  async createFiscalPeriod(data: Prisma.FiscalPeriodCreateInput): Promise<unknown> {
    return prisma.fiscalPeriod.create({ data });
  }

  async updateFiscalPeriod(code: string, data: Prisma.FiscalPeriodUpdateInput): Promise<unknown> {
    return prisma.fiscalPeriod.update({ where: { fiscalPeriodCode: code }, data });
  }

  async deleteFiscalPeriod(code: string): Promise<void> {
    await prisma.fiscalPeriod.delete({ where: { fiscalPeriodCode: code } });
  }

  // --- Trial Balance ---

  async getTrialBalance(companyId: number, dateFrom?: Date, dateTo?: Date, glAccMainCode?: string): Promise<unknown[]> {
    // Aggregate bank line amounts grouped by GL account as a simplified trial balance
    const where: Prisma.GlAccountWhereInput = { companyId };
    if (glAccMainCode) where.glAccMainCode = glAccMainCode;

    const accounts = await prisma.glAccount.findMany({
      where,
      select: {
        id: true,
        glAccCode: true,
        glAccName: true,
        glAccMainCode: true,
        bankLines: {
          where: {
            bankHeader: {
              companyId,
              ...(dateFrom || dateTo
                ? {
                    documentDate: {
                      ...(dateFrom && { gte: dateFrom }),
                      ...(dateTo && { lte: dateTo }),
                    },
                  }
                : {}),
            },
          },
          select: {
            amount: true,
            isBankDebited: true,
          },
        },
      },
      orderBy: { glAccCode: 'asc' },
    });

    return accounts.map((acc) => {
      let debit = 0;
      let credit = 0;
      for (const line of acc.bankLines) {
        const amt = Number(line.amount ?? 0);
        if (line.isBankDebited) {
          debit += amt;
        } else {
          credit += amt;
        }
      }
      return {
        glAccCode: acc.glAccCode,
        glAccName: acc.glAccName,
        glAccMainCode: acc.glAccMainCode,
        debit: Math.round(debit * 100) / 100,
        credit: Math.round(credit * 100) / 100,
        balance: Math.round((debit - credit) * 100) / 100,
      };
    });
  }
}

export const glRepository = new GlRepository();
