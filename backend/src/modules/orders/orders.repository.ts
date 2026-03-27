// ============================================================================
// Nebim V3 ERP - Orders Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface OrderFilters {
  companyId: number;
  search?: string;
  currAccId?: number;
  orderTypeCode?: number;
  storeId?: number;
  warehouseId?: number;
  isSuspended?: boolean;
  isClosed?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
  docCurrencyCode?: string;
}

export interface OrderLineCurrencyData {
  currencyCode: string;
  exchangeRate: number;
  price: number;
  amount: number;
  ldiscount1: number;
  ldiscount2: number;
  ldiscount3: number;
  ldiscount4: number;
  ldiscount5: number;
  tdiscount1: number;
  tdiscount2: number;
  tdiscount3: number;
  tdiscount4: number;
  tdiscount5: number;
  taxBase: number;
  pct: number;
  vat: number;
  vatDeduction: number;
  netAmount: number;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class OrdersRepository {
  // -----------------------------------------------------------------------
  // Build WHERE clause
  // -----------------------------------------------------------------------

  private buildWhere(filters: OrderFilters): Prisma.OrderHeaderWhereInput {
    const where: Prisma.OrderHeaderWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { orderNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { documentNumber: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.currAccId !== undefined) {
      where.currAccId = filters.currAccId;
    }

    if (filters.orderTypeCode !== undefined) {
      where.orderTypeCode = filters.orderTypeCode;
    }

    if (filters.storeId !== undefined) {
      where.storeId = filters.storeId;
    }

    if (filters.warehouseId !== undefined) {
      where.warehouseId = filters.warehouseId;
    }

    if (filters.isSuspended !== undefined) {
      where.isSuspended = filters.isSuspended;
    }

    if (filters.docCurrencyCode) {
      where.docCurrencyCode = filters.docCurrencyCode;
    }

    // Date range
    if (filters.dateFrom || filters.dateTo) {
      where.orderDate = {};
      if (filters.dateFrom) {
        (where.orderDate as Prisma.DateTimeFilter).gte = filters.dateFrom;
      }
      if (filters.dateTo) {
        (where.orderDate as Prisma.DateTimeFilter).lte = filters.dateTo;
      }
    }

    return where;
  }

  // -----------------------------------------------------------------------
  // Find All (paginated + filtered)
  // -----------------------------------------------------------------------

  async findAll(
    filters: OrderFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.orderHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          orderTypeCode: true,
          processCode: true,
          orderNumber: true,
          orderDate: true,
          documentNumber: true,
          description: true,
          docCurrencyCode: true,
          exchangeRate: true,
          paymentTerm: true,
          tdisRate1: true,
          tdisRate2: true,
          tdisRate3: true,
          tdisRate4: true,
          tdisRate5: true,
          isCreditSale: true,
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
      prisma.orderHeader.count({ where }),
    ]);

    return { data, total };
  }

  // -----------------------------------------------------------------------
  // Find By ID (with full details)
  // -----------------------------------------------------------------------

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.orderHeader.findFirst({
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
        toWarehouse: {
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
          },
        },
        paymentPlans: {
          orderBy: { dueDate: 'asc' },
        },
        createdBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
        updatedBy: {
          select: { id: true, email: true, firstName: true, lastName: true },
        },
      },
    });
  }

  // -----------------------------------------------------------------------
  // Create (header + lines + lineCurrencies + paymentPlan in transaction)
  // -----------------------------------------------------------------------

  async create(
    headerData: Prisma.OrderHeaderCreateInput,
    linesData: Prisma.OrderLineCreateManyInput[],
    lineCurrenciesData: Prisma.OrderLineCurrencyCreateManyInput[],
    paymentPlanData: Prisma.OrderPaymentPlanCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      // 1. Create header
      const header = await tx.orderHeader.create({
        data: headerData,
        select: { id: true, orderNumber: true },
      });

      // 2. Create lines
      if (linesData.length > 0) {
        await tx.orderLine.createMany({ data: linesData });
      }

      // 3. Create line currencies
      if (lineCurrenciesData.length > 0) {
        await tx.orderLineCurrency.createMany({ data: lineCurrenciesData });
      }

      // 4. Create payment plans
      if (paymentPlanData.length > 0) {
        await tx.orderPaymentPlan.createMany({ data: paymentPlanData });
      }

      // 5. Return full order
      return tx.orderHeader.findFirst({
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
          paymentPlans: { orderBy: { dueDate: 'asc' } },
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
    data: Prisma.OrderHeaderUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.orderHeader.updateMany({
      where: { id, companyId },
      data,
    });

    return this.findById(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Soft Delete
  // -----------------------------------------------------------------------

  async softDelete(id: string, companyId: number): Promise<void> {
    await prisma.orderHeader.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  // -----------------------------------------------------------------------
  // Add Line (with currencies, in transaction)
  // -----------------------------------------------------------------------

  async addLine(
    lineData: Prisma.OrderLineCreateManyInput,
    currenciesData: Prisma.OrderLineCurrencyCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const line = await tx.orderLine.create({
        data: lineData as Prisma.OrderLineUncheckedCreateInput,
        include: {
          item: {
            select: { id: true, itemCode: true, itemName: true },
          },
          currencies: true,
        },
      });

      if (currenciesData.length > 0) {
        await tx.orderLineCurrency.createMany({ data: currenciesData });
      }

      // Re-fetch with currencies
      return tx.orderLine.findFirst({
        where: { id: line.id },
        include: {
          item: {
            select: { id: true, itemCode: true, itemName: true },
          },
          currencies: true,
        },
      });
    });
  }

  // -----------------------------------------------------------------------
  // Update Line
  // -----------------------------------------------------------------------

  async updateLine(
    lineId: string,
    data: Prisma.OrderLineUpdateManyMutationInput,
    currenciesData?: Prisma.OrderLineCurrencyCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      await tx.orderLine.updateMany({
        where: { id: lineId },
        data,
      });

      // Replace currencies if provided
      if (currenciesData) {
        await tx.orderLineCurrency.deleteMany({
          where: { orderLineId: lineId },
        });
        if (currenciesData.length > 0) {
          await tx.orderLineCurrency.createMany({ data: currenciesData });
        }
      }

      return tx.orderLine.findFirst({
        where: { id: lineId },
        include: {
          item: {
            select: { id: true, itemCode: true, itemName: true },
          },
          currencies: true,
        },
      });
    });
  }

  // -----------------------------------------------------------------------
  // Delete Line
  // -----------------------------------------------------------------------

  async deleteLine(lineId: string): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.orderLineCurrency.deleteMany({
        where: { orderLineId: lineId },
      });
      await tx.orderLine.delete({ where: { id: lineId } });
    });
  }

  // -----------------------------------------------------------------------
  // Find Line By ID
  // -----------------------------------------------------------------------

  async findLineById(lineId: string): Promise<unknown | null> {
    return prisma.orderLine.findFirst({
      where: { id: lineId },
      include: {
        orderHeader: { select: { id: true, companyId: true } },
        item: { select: { id: true, itemCode: true, itemName: true } },
        currencies: true,
      },
    });
  }

  // -----------------------------------------------------------------------
  // Get Order Summary (totals)
  // -----------------------------------------------------------------------

  async getOrderSummary(orderId: string, companyId: number): Promise<unknown> {
    const order = await prisma.orderHeader.findFirst({
      where: { id: orderId, companyId },
      select: {
        id: true,
        orderNumber: true,
        docCurrencyCode: true,
        lines: {
          select: {
            currencies: {
              select: {
                currencyCode: true,
                amount: true,
                vat: true,
                netAmount: true,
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

    return order;
  }

  // -----------------------------------------------------------------------
  // Find by order number (for uniqueness check)
  // -----------------------------------------------------------------------

  async findByOrderNumber(orderNumber: string, companyId: number): Promise<unknown | null> {
    return prisma.orderHeader.findFirst({
      where: { orderNumber, companyId },
      select: { id: true, orderNumber: true },
    });
  }

  // -----------------------------------------------------------------------
  // Get next line sort order
  // -----------------------------------------------------------------------

  async getNextSortOrder(orderHeaderId: string): Promise<number> {
    const maxLine = await prisma.orderLine.findFirst({
      where: { orderHeaderId },
      orderBy: { sortOrder: 'desc' },
      select: { sortOrder: true },
    });
    return (maxLine?.sortOrder ?? 0) + 1;
  }
}

export const ordersRepository = new OrdersRepository();
