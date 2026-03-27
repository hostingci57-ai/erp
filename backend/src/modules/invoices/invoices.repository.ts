// ============================================================================
// Nebim V3 ERP - Invoices Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface InvoiceFilters {
  companyId: number;
  search?: string;
  currAccId?: number;
  transTypeCode?: number;
  storeId?: number;
  warehouseId?: number;
  isReturn?: boolean;
  isPostingJournal?: boolean;
  eInvoiceStatusCode?: number;
  dateFrom?: Date;
  dateTo?: Date;
  docCurrencyCode?: string;
  isOrderBase?: boolean;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class InvoicesRepository {
  // -----------------------------------------------------------------------
  // Build WHERE clause
  // -----------------------------------------------------------------------

  private buildWhere(filters: InvoiceFilters): Prisma.InvoiceHeaderWhereInput {
    const where: Prisma.InvoiceHeaderWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { invoiceNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { einvoiceNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.currAccId !== undefined) {
      where.currAccId = filters.currAccId;
    }

    if (filters.transTypeCode !== undefined) {
      where.transTypeCode = filters.transTypeCode;
    }

    if (filters.storeId !== undefined) {
      where.storeId = filters.storeId;
    }

    if (filters.warehouseId !== undefined) {
      where.warehouseId = filters.warehouseId;
    }

    if (filters.isReturn !== undefined) {
      where.isReturn = filters.isReturn;
    }

    if (filters.isPostingJournal !== undefined) {
      where.isPostingJournal = filters.isPostingJournal;
    }

    if (filters.eInvoiceStatusCode !== undefined) {
      where.einvoiceStatusCode = filters.eInvoiceStatusCode;
    }

    if (filters.docCurrencyCode) {
      where.docCurrencyCode = filters.docCurrencyCode;
    }

    if (filters.isOrderBase !== undefined) {
      where.isOrderBase = filters.isOrderBase;
    }

    // Date range
    if (filters.dateFrom || filters.dateTo) {
      where.invoiceDate = {};
      if (filters.dateFrom) {
        (where.invoiceDate as Prisma.DateTimeFilter).gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        (where.invoiceDate as Prisma.DateTimeFilter).lte = filters.dateTo;
      }
    }

    return where;
  }

  // -----------------------------------------------------------------------
  // Find All (paginated + filtered)
  // -----------------------------------------------------------------------

  async findAll(
    filters: InvoiceFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.invoiceHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          transTypeCode: true,
          processCode: true,
          invoiceNumber: true,
          isReturn: true,
          invoiceDate: true,
          operationDate: true,
          description: true,
          docCurrencyCode: true,
          exchangeRate: true,
          paymentTerm: true,
          tdisRate1: true,
          tdisRate2: true,
          tdisRate3: true,
          tdisRate4: true,
          tdisRate5: true,
          isOrderBase: true,
          isShipmentBase: true,
          isCreditSale: true,
          stoppageRate: true,
          isPostingJournal: true,
          einvoiceNumber: true,
          einvoiceStatusCode: true,
          isIncludedVat: true,
          isSuspended: true,
          isLocked: true,
          createdAt: true,
          updatedAt: true,
          currentAccount: {
            select: {
              id: true,
              currAccCode: true,
              currAccDescription: true,
            },
          },
          store: {
            select: {
              id: true,
              storeCode: true,
              storeName: true,
            },
          },
          warehouse: {
            select: {
              id: true,
              warehouseCode: true,
              warehouseName: true,
            },
          },
          _count: {
            select: { lines: true },
          },
        },
      }),
      prisma.invoiceHeader.count({ where }),
    ]);

    return { data, total };
  }

  // -----------------------------------------------------------------------
  // Find By ID (with full details)
  // -----------------------------------------------------------------------

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.invoiceHeader.findFirst({
      where: { id, companyId },
      include: {
        currentAccount: {
          select: {
            id: true,
            currAccCode: true,
            currAccDescription: true,
            taxNumber: true,
            taxOffice: true,
          },
        },
        store: {
          select: {
            id: true,
            storeCode: true,
            storeName: true,
          },
        },
        warehouse: {
          select: {
            id: true,
            warehouseCode: true,
            warehouseName: true,
          },
        },
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: {
            item: {
              select: {
                id: true,
                itemCode: true,
                itemName: true,
                unitCode1: true,
                unitCode2: true,
              },
            },
            currencies: true,
            orderLine: {
              select: {
                id: true,
                orderHeaderId: true,
                orderHeader: {
                  select: {
                    id: true,
                    orderNumber: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  // -----------------------------------------------------------------------
  // Create (header + lines + currencies in $transaction)
  // -----------------------------------------------------------------------

  async create(
    headerData: Prisma.InvoiceHeaderCreateInput,
    linesData: Prisma.InvoiceLineCreateManyInput[],
    lineCurrenciesData: Prisma.InvoiceLineCurrencyCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      // 1. Create header
      const header = await tx.invoiceHeader.create({
        data: headerData,
        select: { id: true, invoiceNumber: true },
      });

      // 2. Create lines
      if (linesData.length > 0) {
        await tx.invoiceLine.createMany({ data: linesData });
      }

      // 3. Create line currencies
      if (lineCurrenciesData.length > 0) {
        await tx.invoiceLineCurrency.createMany({ data: lineCurrenciesData });
      }

      // 4. Return full invoice
      return tx.invoiceHeader.findFirst({
        where: { id: header.id },
        include: {
          currentAccount: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
          lines: {
            orderBy: { sortOrder: 'asc' },
            include: {
              item: {
                select: { id: true, itemCode: true, itemName: true },
              },
              currencies: true,
            },
          },
        },
      });
    });
  }

  // -----------------------------------------------------------------------
  // Update
  // -----------------------------------------------------------------------

  async update(
    id: string,
    companyId: number,
    data: Prisma.InvoiceHeaderUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.invoiceHeader.updateMany({
      where: { id, companyId },
      data,
    });

    return this.findById(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Soft Delete
  // -----------------------------------------------------------------------

  async softDelete(id: string, companyId: number): Promise<void> {
    await prisma.invoiceHeader.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  // -----------------------------------------------------------------------
  // Post to Journal (muhasebeleştirme)
  // -----------------------------------------------------------------------

  async postToJournal(id: string, companyId: number): Promise<unknown> {
    await prisma.invoiceHeader.updateMany({
      where: { id, companyId },
      data: {
        isPostingJournal: true,
        journalDate: new Date(),
      },
    });

    return this.findById(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Get Invoice Totals
  // -----------------------------------------------------------------------

  async getInvoiceTotals(invoiceId: string, companyId: number): Promise<unknown> {
    const invoice = await prisma.invoiceHeader.findFirst({
      where: { id: invoiceId, companyId },
      select: {
        id: true,
        invoiceNumber: true,
        docCurrencyCode: true,
        stoppageRate: true,
        lines: {
          select: {
            currencies: {
              select: {
                currencyCode: true,
                amount: true,
                vat: true,
                pct: true,
                netAmount: true,
                taxBase: true,
                stoppageAmount: true,
                ldiscount1: true,
                ldiscount2: true,
                ldiscount3: true,
                ldiscount4: true,
                ldiscount5: true,
                tdiscount1: true,
                tdiscount2: true,
                tdiscount3: true,
                tdiscount4: true,
                tdiscount5: true,
              },
            },
          },
        },
      },
    });

    return invoice;
  }

  // -----------------------------------------------------------------------
  // Find by invoice number (for uniqueness check)
  // -----------------------------------------------------------------------

  async findByInvoiceNumber(invoiceNumber: string, companyId: number): Promise<unknown | null> {
    return prisma.invoiceHeader.findFirst({
      where: { invoiceNumber, companyId },
      select: { id: true, invoiceNumber: true },
    });
  }

  // -----------------------------------------------------------------------
  // Update e-Invoice status
  // -----------------------------------------------------------------------

  async updateEInvoiceStatus(
    id: string,
    companyId: number,
    statusCode: number,
    einvoiceNumber?: string,
  ): Promise<unknown> {
    await prisma.invoiceHeader.updateMany({
      where: { id, companyId },
      data: {
        einvoiceStatusCode: statusCode,
        ...(einvoiceNumber && { einvoiceNumber }),
      },
    });

    return this.findById(id, companyId);
  }
}

export const invoicesRepository = new InvoicesRepository();
