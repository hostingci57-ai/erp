// ============================================================================
// Nebim V3 ERP - Current Accounts Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface CurrAccFilters {
  companyId: number;
  search?: string;
  currAccTypeCode?: number;
  customerTypeCode?: number;
  isIndividual?: boolean;
  isVip?: boolean;
  isBlocked?: boolean;
  isSubjectToEinvoice?: boolean;
  currencyCode?: string;
  officeId?: number;
}

export interface StatementFilter {
  startDate?: Date;
  endDate?: Date;
  page: number;
  limit: number;
}

export interface BalanceResult {
  totalDebit: number;
  totalCredit: number;
  balance: number;
  currencyCode: string;
}

export interface StatementLine {
  id: string;
  date: Date;
  type: string;
  documentNumber: string | null;
  description: string | null;
  debit: number;
  credit: number;
  balance: number;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class CurrentAccountsRepository {
  // -----------------------------------------------------------------------
  // Build WHERE clause
  // -----------------------------------------------------------------------

  private buildWhere(filters: CurrAccFilters): Prisma.CurrentAccountWhereInput {
    const where: Prisma.CurrentAccountWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { currAccCode: { contains: filters.search, mode: 'insensitive' } },
        { currAccName: { contains: filters.search, mode: 'insensitive' } },
        { firstName: { contains: filters.search, mode: 'insensitive' } },
        { lastName: { contains: filters.search, mode: 'insensitive' } },
        { taxNumber: { contains: filters.search, mode: 'insensitive' } },
        { identityNum: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.currAccTypeCode !== undefined) {
      where.currAccTypeCode = filters.currAccTypeCode;
    }

    if (filters.customerTypeCode !== undefined) {
      where.customerTypeCode = filters.customerTypeCode;
    }

    if (filters.isIndividual !== undefined) {
      where.isIndividual = filters.isIndividual;
    }

    if (filters.isVip !== undefined) {
      where.isVip = filters.isVip;
    }

    if (filters.isBlocked !== undefined) {
      where.isBlocked = filters.isBlocked;
    }

    if (filters.isSubjectToEinvoice !== undefined) {
      where.isSubjectToEinvoice = filters.isSubjectToEinvoice;
    }

    if (filters.currencyCode) {
      where.currencyCode = filters.currencyCode;
    }

    if (filters.officeId !== undefined) {
      where.officeId = filters.officeId;
    }

    return where;
  }

  // -----------------------------------------------------------------------
  // Find All (paginated + filtered)
  // -----------------------------------------------------------------------

  async findAll(
    filters: CurrAccFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.currentAccount.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          currAccCode: true,
          currAccTypeCode: true,
          currAccName: true,
          firstName: true,
          lastName: true,
          isIndividual: true,
          taxNumber: true,
          identityNum: true,
          currencyCode: true,
          creditLimit: true,
          isVip: true,
          isBlocked: true,
          isSubjectToEinvoice: true,
          paymentTerm: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.currentAccount.count({ where }),
    ]);

    return { data, total };
  }

  // -----------------------------------------------------------------------
  // Find By ID (with addresses)
  // -----------------------------------------------------------------------

  async findById(id: number, companyId: number): Promise<unknown | null> {
    return prisma.currentAccount.findFirst({
      where: { id, companyId },
      include: {
        addresses: {
          select: {
            id: true,
            addressType: true,
            addressLine: true,
            countryCode: true,
            stateCode: true,
            cityCode: true,
            district: true,
            zipCode: true,
            phone: true,
            email: true,
            isDefault: true,
          },
          orderBy: { isDefault: 'desc' },
        },
        office: {
          select: {
            id: true,
            officeCode: true,
            officeName: true,
          },
        },
        taxOffice: {
          select: {
            taxOfficeCode: true,
            taxOfficeName: true,
          },
        },
      },
    });
  }

  // -----------------------------------------------------------------------
  // Create
  // -----------------------------------------------------------------------

  async create(
    data: Prisma.CurrentAccountCreateInput,
  ): Promise<unknown> {
    return prisma.currentAccount.create({
      data,
      select: {
        id: true,
        currAccCode: true,
        currAccTypeCode: true,
        currAccName: true,
        firstName: true,
        lastName: true,
        isIndividual: true,
        currencyCode: true,
        creditLimit: true,
        isVip: true,
        isBlocked: true,
        createdAt: true,
      },
    });
  }

  // -----------------------------------------------------------------------
  // Update
  // -----------------------------------------------------------------------

  async update(
    id: number,
    companyId: number,
    data: Prisma.CurrentAccountUpdateInput,
  ): Promise<unknown> {
    await prisma.currentAccount.updateMany({
      where: { id, companyId },
      data: data as Prisma.CurrentAccountUpdateManyMutationInput,
    });

    return this.findById(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Soft Delete
  // -----------------------------------------------------------------------

  async softDelete(id: number, companyId: number): Promise<void> {
    await prisma.currentAccount.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  // -----------------------------------------------------------------------
  // Find by code + type (for uniqueness check)
  // -----------------------------------------------------------------------

  async findByCodeAndType(
    currAccCode: string,
    currAccTypeCode: number,
    companyId: number,
  ): Promise<unknown | null> {
    return prisma.currentAccount.findFirst({
      where: { currAccCode, currAccTypeCode, companyId },
      select: { id: true, currAccCode: true, currAccTypeCode: true },
    });
  }

  // -----------------------------------------------------------------------
  // Get Balance
  // -----------------------------------------------------------------------

  async getBalance(id: number, companyId: number): Promise<BalanceResult | null> {
    // First verify the account exists and get its currency
    const account = await prisma.currentAccount.findFirst({
      where: { id, companyId },
      select: { id: true, currencyCode: true, currAccTypeCode: true },
    });

    if (!account) return null;

    // Fetch invoices with their lines to calculate totals
    // Sales invoices (transTypeCode=2) are debit for the customer
    // Purchase invoices (transTypeCode=1) are credit for the vendor
    // Returns reverse the direction
    const invoices = await prisma.invoiceHeader.findMany({
      where: {
        currAccId: id,
        companyId,
      },
      select: {
        transTypeCode: true,
        isReturn: true,
        lines: {
          select: {
            price: true,
            qty1: true,
            vatRate: true,
          },
        },
      },
    });

    let totalDebit = 0;
    let totalCredit = 0;

    for (const inv of invoices) {
      const invoiceTotal = inv.lines.reduce((sum, line) => {
        const lineNet = line.price.toNumber() * line.qty1;
        const lineVat = lineNet * (line.vatRate / 100);
        return sum + lineNet + lineVat;
      }, 0);

      // Sales (2) and Purchase Return (3) = debit
      // Purchase (1) and Sales Return (4) = credit
      const isDebit = inv.transTypeCode === 2 || inv.transTypeCode === 3;

      if (isDebit) {
        totalDebit += invoiceTotal;
      } else {
        totalCredit += invoiceTotal;
      }
    }

    return {
      totalDebit: Math.round(totalDebit * 100) / 100,
      totalCredit: Math.round(totalCredit * 100) / 100,
      balance: Math.round((totalDebit - totalCredit) * 100) / 100,
      currencyCode: account.currencyCode,
    };
  }

  // -----------------------------------------------------------------------
  // Get Statement
  // -----------------------------------------------------------------------

  async getStatement(
    id: number,
    companyId: number,
    filter: StatementFilter,
  ): Promise<{ data: StatementLine[]; total: number }> {
    // Build date filter for invoices
    const dateFilter: Prisma.InvoiceHeaderWhereInput = {
      currAccId: id,
      companyId,
    };

    if (filter.startDate || filter.endDate) {
      dateFilter.invoiceDate = {};
      if (filter.startDate) {
        (dateFilter.invoiceDate as Record<string, Date>).gte = filter.startDate;
      }
      if (filter.endDate) {
        (dateFilter.invoiceDate as Record<string, Date>).lte = filter.endDate;
      }
    }

    const skip = (filter.page - 1) * filter.limit;

    const [invoices, total] = await prisma.$transaction([
      prisma.invoiceHeader.findMany({
        where: dateFilter,
        skip,
        take: filter.limit,
        orderBy: { invoiceDate: 'asc' },
        select: {
          id: true,
          invoiceDate: true,
          transTypeCode: true,
          invoiceNumber: true,
          description: true,
          isReturn: true,
          lines: {
            select: {
              price: true,
              qty1: true,
              vatRate: true,
            },
          },
        },
      }),
      prisma.invoiceHeader.count({ where: dateFilter }),
    ]);

    // Map to statement lines with running balance
    let runningBalance = 0;
    const statementLines: StatementLine[] = invoices.map((inv) => {
      const lineTotal = inv.lines.reduce((sum, line) => {
        const lineNet = line.price.toNumber() * line.qty1;
        const lineVat = lineNet * (line.vatRate / 100);
        return sum + lineNet + lineVat;
      }, 0);

      // Sales (2) and Purchase Return (3) = debit for customer
      // Purchase (1) and Sales Return (4) = credit for customer
      const isDebit = inv.transTypeCode === 2 || inv.transTypeCode === 3;
      const debit = isDebit ? lineTotal : 0;
      const credit = isDebit ? 0 : lineTotal;
      runningBalance += debit - credit;

      const transTypeNames: Record<number, string> = {
        1: 'Purchase Invoice',
        2: 'Sales Invoice',
        3: 'Purchase Return',
        4: 'Sales Return',
        5: 'Expense Invoice',
      };

      return {
        id: inv.id,
        date: inv.invoiceDate,
        type: transTypeNames[inv.transTypeCode] ?? `Type ${inv.transTypeCode}`,
        documentNumber: inv.invoiceNumber,
        description: inv.description,
        debit,
        credit,
        balance: runningBalance,
      };
    });

    return { data: statementLines, total };
  }
}

export const currentAccountsRepository = new CurrentAccountsRepository();
