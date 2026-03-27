// ============================================================================
// Nebim V3 ERP - Orders Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { ordersRepository, OrderFilters } from './orders.repository';
import {
  CreateOrderInput,
  UpdateOrderInput,
  ListOrdersInput,
  AddOrderLineInput,
  UpdateOrderLineInput,
} from './orders.schema';

// ---------------------------------------------------------------------------
// Nebim 5-tier discount formula
// price * (1 - dis1/100) * (1 - dis2/100) * (1 - dis3/100) * (1 - dis4/100) * (1 - dis5/100) * qty
// ---------------------------------------------------------------------------

interface LineCurrencyCalc {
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

function calculateLineCurrency(
  price: number,
  qty: number,
  ldisRates: number[],
  tdisRates: number[],
  vatRate: number,
  pctRate: number,
  currencyCode: string,
  exchangeRate: number,
): LineCurrencyCalc {
  // Gross amount
  const grossAmount = price * qty;

  // Apply 5-tier line discounts (cascading)
  let discountedPrice = price;
  const ldisAmounts: number[] = [];
  for (const rate of ldisRates) {
    const disAmount = discountedPrice * qty * (rate / 100);
    ldisAmounts.push(Math.round(disAmount * 100) / 100);
    discountedPrice = discountedPrice * (1 - rate / 100);
  }

  const afterLineDiscount = discountedPrice * qty;

  // Apply 5-tier header discounts (cascading on the line-discounted amount)
  let afterAllDiscount = afterLineDiscount;
  const tdisAmounts: number[] = [];
  for (const rate of tdisRates) {
    const disAmount = afterAllDiscount * (rate / 100);
    tdisAmounts.push(Math.round(disAmount * 100) / 100);
    afterAllDiscount = afterAllDiscount * (1 - rate / 100);
  }

  const taxBase = Math.round(afterAllDiscount * 100) / 100;

  // PCT (Special Consumption Tax)
  const pctAmount = Math.round(taxBase * (pctRate / 100) * 100) / 100;

  // VAT on (taxBase + pct)
  const vatAmount = Math.round((taxBase + pctAmount) * (vatRate / 100) * 100) / 100;

  // Net amount
  const netAmount = Math.round((taxBase + pctAmount + vatAmount) * 100) / 100;

  return {
    currencyCode,
    exchangeRate,
    price,
    amount: Math.round(grossAmount * 100) / 100,
    ldiscount1: ldisAmounts[0] ?? 0,
    ldiscount2: ldisAmounts[1] ?? 0,
    ldiscount3: ldisAmounts[2] ?? 0,
    ldiscount4: ldisAmounts[3] ?? 0,
    ldiscount5: ldisAmounts[4] ?? 0,
    tdiscount1: tdisAmounts[0] ?? 0,
    tdiscount2: tdisAmounts[1] ?? 0,
    tdiscount3: tdisAmounts[2] ?? 0,
    tdiscount4: tdisAmounts[3] ?? 0,
    tdiscount5: tdisAmounts[4] ?? 0,
    taxBase,
    pct: pctAmount,
    vat: vatAmount,
    vatDeduction: 0,
    netAmount,
  };
}

// ---------------------------------------------------------------------------
// Auto order number generator
// ---------------------------------------------------------------------------

async function generateOrderNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `ORD-${year}-`;

  const lastOrder = await prisma.orderHeader.findFirst({
    where: {
      companyId,
      orderNumber: { startsWith: prefix },
    },
    orderBy: { orderNumber: 'desc' },
    select: { orderNumber: true },
  });

  if (!lastOrder) {
    return `${prefix}000001`;
  }

  const lastSeq = parseInt(lastOrder.orderNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class OrdersService {
  // -----------------------------------------------------------------------
  // Get All Orders (paginated + filtered)
  // -----------------------------------------------------------------------

  async getAll(
    companyId: number,
    query: ListOrdersInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: OrderFilters = {
      companyId,
      search: query.search,
      currAccId: query.currAccId,
      orderTypeCode: query.orderTypeCode,
      storeId: query.storeId,
      warehouseId: query.warehouseId,
      isSuspended: query.isSuspended,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      docCurrencyCode: query.docCurrencyCode,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await ordersRepository.findAll(filters, pagination);

    return { data, total, page: query.page, limit: query.limit };
  }

  // -----------------------------------------------------------------------
  // Get Order By ID
  // -----------------------------------------------------------------------

  async getById(id: string, companyId: number): Promise<unknown> {
    const order = await ordersRepository.findById(id, companyId);

    if (!order) {
      throw new NotFoundError('Order', id);
    }

    return order;
  }

  // -----------------------------------------------------------------------
  // Create Order
  // -----------------------------------------------------------------------

  async create(
    companyId: number,
    input: CreateOrderInput,
    userId?: number,
  ): Promise<unknown> {
    // Auto-generate order number if not provided
    const orderNumber = input.orderNumber?.trim() || await generateOrderNumber(companyId);

    // Check uniqueness
    const existing = await ordersRepository.findByOrderNumber(orderNumber, companyId);
    if (existing) {
      throw new ConflictError(`Order with number '${orderNumber}' already exists`);
    }

    // Validate current account exists
    const currAcc = await prisma.currentAccount.findFirst({
      where: { id: input.currAccId, companyId },
      select: { id: true },
    });
    if (!currAcc) {
      throw new NotFoundError('Current Account', input.currAccId);
    }

    // Header discount rates
    const tdisRates = [
      input.tdisRate1,
      input.tdisRate2,
      input.tdisRate3,
      input.tdisRate4,
      input.tdisRate5,
    ];

    // Prepare line IDs for linking currencies
    const linesData: Prisma.OrderLineCreateManyInput[] = [];
    const lineCurrenciesData: Prisma.OrderLineCurrencyCreateManyInput[] = [];
    const lineIds: string[] = [];

    // Generate UUIDs for lines
    const crypto = await import('crypto');

    for (let i = 0; i < input.lines.length; i++) {
      const line = input.lines[i];
      const lineId = crypto.randomUUID();
      lineIds.push(lineId);

      linesData.push({
        id: lineId,
        orderHeaderId: '', // Will be set after header creation
        sortOrder: i + 1,
        itemId: line.itemId,
        colorCode: line.colorCode,
        itemDim1Code: line.itemDim1Code,
        itemDim2Code: line.itemDim2Code,
        itemDim3Code: line.itemDim3Code,
        qty1: line.qty1,
        qty2: line.qty2,
        price: line.price,
        vatCode: line.vatCode,
        vatRate: line.vatRate,
        pctCode: line.pctCode,
        pctRate: line.pctRate,
        ldisRate1: line.ldisRate1,
        ldisRate2: line.ldisRate2,
        ldisRate3: line.ldisRate3,
        ldisRate4: line.ldisRate4,
        ldisRate5: line.ldisRate5,
        deliveryDate: line.deliveryDate,
        salespersonCode: line.salespersonCode,
        lineDescription: line.lineDescription,
        batchCode: line.batchCode,
        usedBarcode: line.usedBarcode,
        docCurrencyCode: input.docCurrencyCode,
        priceCurrencyCode: line.priceCurrencyCode ?? input.docCurrencyCode,
        priceExchangeRate: line.priceExchangeRate,
        costCenterCode: line.costCenterCode,
      });

      // Calculate line currency (doc currency)
      const ldisRates = [
        line.ldisRate1,
        line.ldisRate2,
        line.ldisRate3,
        line.ldisRate4,
        line.ldisRate5,
      ];

      const calc = calculateLineCurrency(
        line.price,
        line.qty1,
        ldisRates,
        tdisRates,
        line.vatRate,
        line.pctRate ?? 0,
        input.docCurrencyCode,
        input.exchangeRate,
      );

      lineCurrenciesData.push({
        orderLineId: lineId,
        currencyCode: calc.currencyCode,
        exchangeRate: calc.exchangeRate,
        price: calc.price,
        amount: calc.amount,
        ldiscount1: calc.ldiscount1,
        ldiscount2: calc.ldiscount2,
        ldiscount3: calc.ldiscount3,
        ldiscount4: calc.ldiscount4,
        ldiscount5: calc.ldiscount5,
        tdiscount1: calc.tdiscount1,
        tdiscount2: calc.tdiscount2,
        tdiscount3: calc.tdiscount3,
        tdiscount4: calc.tdiscount4,
        tdiscount5: calc.tdiscount5,
        taxBase: calc.taxBase,
        pct: calc.pct,
        vat: calc.vat,
        vatDeduction: calc.vatDeduction,
        netAmount: calc.netAmount,
      });

      // If doc currency differs from local currency, add local currency record
      if (input.docCurrencyCode !== input.localCurrencyCode) {
        const localCalc = calculateLineCurrency(
          line.price * input.exchangeRate,
          line.qty1,
          ldisRates,
          tdisRates,
          line.vatRate,
          line.pctRate ?? 0,
          input.localCurrencyCode,
          1,
        );

        lineCurrenciesData.push({
          orderLineId: lineId,
          currencyCode: localCalc.currencyCode,
          exchangeRate: 1,
          price: localCalc.price,
          amount: localCalc.amount,
          ldiscount1: localCalc.ldiscount1,
          ldiscount2: localCalc.ldiscount2,
          ldiscount3: localCalc.ldiscount3,
          ldiscount4: localCalc.ldiscount4,
          ldiscount5: localCalc.ldiscount5,
          tdiscount1: localCalc.tdiscount1,
          tdiscount2: localCalc.tdiscount2,
          tdiscount3: localCalc.tdiscount3,
          tdiscount4: localCalc.tdiscount4,
          tdiscount5: localCalc.tdiscount5,
          taxBase: localCalc.taxBase,
          pct: localCalc.pct,
          vat: localCalc.vat,
          vatDeduction: localCalc.vatDeduction,
          netAmount: localCalc.netAmount,
        });
      }
    }

    // Payment plan data
    const paymentPlanData: Prisma.OrderPaymentPlanCreateManyInput[] = [];
    if (input.paymentPlan) {
      for (const plan of input.paymentPlan) {
        paymentPlanData.push({
          orderHeaderId: '', // Will be set in transaction
          dueDate: plan.dueDate,
          amount: plan.amount,
          docCurrencyCode: plan.docCurrencyCode ?? input.docCurrencyCode,
        });
      }
    }

    // Build header create input (using transaction in repository)
    const headerData: Prisma.OrderHeaderCreateInput = {
      orderTypeCode: input.orderTypeCode,
      processCode: input.processCode,
      orderNumber,
      orderDate: input.orderDate,
      orderTime: input.orderTime,
      documentNumber: input.documentNumber,
      description: input.description,
      internalDescription: input.internalDescription,
      docCurrencyCode: input.docCurrencyCode,
      localCurrencyCode: input.localCurrencyCode,
      exchangeRate: input.exchangeRate,
      paymentTerm: input.paymentTerm,
      paymentMethodCode: input.paymentMethodCode,
      shipmentMethodCode: input.shipmentMethodCode,
      deliveryCompanyCode: input.deliveryCompanyCode,
      glTypeCode: input.glTypeCode,
      tdisRate1: input.tdisRate1,
      tdisRate2: input.tdisRate2,
      tdisRate3: input.tdisRate3,
      tdisRate4: input.tdisRate4,
      tdisRate5: input.tdisRate5,
      isIncludedVat: input.isIncludedVat,
      isCreditSale: input.isCreditSale,
      isSalesViaInternet: input.isSalesViaInternet,
      incotermCode1: input.incotermCode1,
      incotermCode2: input.incotermCode2,
      importFileNumber: input.importFileNumber,
      exportFileNumber: input.exportFileNumber,
      withholdingTaxTypeCode: input.withholdingTaxTypeCode,
      company: { connect: { id: companyId } },
      currentAccount: { connect: { id: input.currAccId } },
      ...(input.storeId && { store: { connect: { id: input.storeId } } }),
      ...(input.warehouseId && { warehouse: { connect: { id: input.warehouseId } } }),
      ...(input.toWarehouseId && { toWarehouse: { connect: { id: input.toWarehouseId } } }),
      ...(input.shippingAddressId && { shippingAddress: { connect: { id: input.shippingAddressId } } }),
      ...(input.billingAddressId && { billingAddress: { connect: { id: input.billingAddressId } } }),
      ...(userId && { createdBy: { connect: { id: userId } } }),
    };

    // Use a transaction to create everything atomically
    return prisma.$transaction(async (tx) => {
      // 1. Create header
      const header = await tx.orderHeader.create({
        data: headerData,
        select: { id: true, orderNumber: true },
      });

      // 2. Update line data with actual header ID
      const finalLinesData = linesData.map((line) => ({
        ...line,
        orderHeaderId: header.id,
      }));

      // 3. Create lines
      if (finalLinesData.length > 0) {
        await tx.orderLine.createMany({ data: finalLinesData });
      }

      // 4. Create line currencies
      if (lineCurrenciesData.length > 0) {
        await tx.orderLineCurrency.createMany({ data: lineCurrenciesData });
      }

      // 5. Create payment plans
      if (paymentPlanData.length > 0) {
        const finalPaymentData = paymentPlanData.map((plan) => ({
          ...plan,
          orderHeaderId: header.id,
        }));
        await tx.orderPaymentPlan.createMany({ data: finalPaymentData });
      }

      // 6. Return full order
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
  // Update Order
  // -----------------------------------------------------------------------

  async update(
    id: string,
    companyId: number,
    input: UpdateOrderInput,
    userId?: number,
  ): Promise<unknown> {
    const existing = await ordersRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Order', id);
    }

    // Check if locked
    if ((existing as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot update a locked order');
    }

    const data: Record<string, unknown> = { ...input };
    if (userId) {
      data.updatedById = userId;
    }

    return ordersRepository.update(id, companyId, data);
  }

  // -----------------------------------------------------------------------
  // Delete Order (Soft)
  // -----------------------------------------------------------------------

  async delete(id: string, companyId: number): Promise<void> {
    const existing = await ordersRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Order', id);
    }

    if ((existing as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot delete a locked order');
    }

    await ordersRepository.softDelete(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Add Line
  // -----------------------------------------------------------------------

  async addLine(
    orderId: string,
    companyId: number,
    input: AddOrderLineInput,
  ): Promise<unknown> {
    const order = await ordersRepository.findById(orderId, companyId) as Record<string, unknown> | null;
    if (!order) {
      throw new NotFoundError('Order', orderId);
    }

    if ((order as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot add line to a locked order');
    }

    const sortOrder = await ordersRepository.getNextSortOrder(orderId);

    const tdisRates = [
      (order as { tdisRate1: number }).tdisRate1 ?? 0,
      (order as { tdisRate2: number }).tdisRate2 ?? 0,
      (order as { tdisRate3: number }).tdisRate3 ?? 0,
      (order as { tdisRate4: number }).tdisRate4 ?? 0,
      (order as { tdisRate5: number }).tdisRate5 ?? 0,
    ];

    const ldisRates = [
      input.ldisRate1,
      input.ldisRate2,
      input.ldisRate3,
      input.ldisRate4,
      input.ldisRate5,
    ];

    const docCurrencyCode = (order as { docCurrencyCode: string }).docCurrencyCode ?? 'TRY';
    const exchangeRate = (order as { exchangeRate: number }).exchangeRate ?? 1;

    const crypto = await import('crypto');
    const lineId = crypto.randomUUID();

    const lineData: Prisma.OrderLineCreateManyInput = {
      id: lineId,
      orderHeaderId: orderId,
      sortOrder,
      itemId: input.itemId,
      colorCode: input.colorCode,
      itemDim1Code: input.itemDim1Code,
      itemDim2Code: input.itemDim2Code,
      itemDim3Code: input.itemDim3Code,
      qty1: input.qty1,
      qty2: input.qty2,
      price: input.price,
      vatCode: input.vatCode,
      vatRate: input.vatRate,
      pctCode: input.pctCode,
      pctRate: input.pctRate,
      ldisRate1: input.ldisRate1,
      ldisRate2: input.ldisRate2,
      ldisRate3: input.ldisRate3,
      ldisRate4: input.ldisRate4,
      ldisRate5: input.ldisRate5,
      deliveryDate: input.deliveryDate,
      salespersonCode: input.salespersonCode,
      lineDescription: input.lineDescription,
      batchCode: input.batchCode,
      usedBarcode: input.usedBarcode,
      docCurrencyCode,
      priceCurrencyCode: input.priceCurrencyCode ?? docCurrencyCode,
      priceExchangeRate: input.priceExchangeRate,
      costCenterCode: input.costCenterCode,
    };

    const calc = calculateLineCurrency(
      input.price,
      input.qty1,
      ldisRates,
      tdisRates,
      input.vatRate,
      input.pctRate ?? 0,
      docCurrencyCode,
      exchangeRate,
    );

    const currenciesData: Prisma.OrderLineCurrencyCreateManyInput[] = [
      {
        orderLineId: lineId,
        currencyCode: calc.currencyCode,
        exchangeRate: calc.exchangeRate,
        price: calc.price,
        amount: calc.amount,
        ldiscount1: calc.ldiscount1,
        ldiscount2: calc.ldiscount2,
        ldiscount3: calc.ldiscount3,
        ldiscount4: calc.ldiscount4,
        ldiscount5: calc.ldiscount5,
        tdiscount1: calc.tdiscount1,
        tdiscount2: calc.tdiscount2,
        tdiscount3: calc.tdiscount3,
        tdiscount4: calc.tdiscount4,
        tdiscount5: calc.tdiscount5,
        taxBase: calc.taxBase,
        pct: calc.pct,
        vat: calc.vat,
        vatDeduction: calc.vatDeduction,
        netAmount: calc.netAmount,
      },
    ];

    return ordersRepository.addLine(lineData, currenciesData);
  }

  // -----------------------------------------------------------------------
  // Update Line
  // -----------------------------------------------------------------------

  async updateLine(
    orderId: string,
    lineId: string,
    companyId: number,
    input: UpdateOrderLineInput,
  ): Promise<unknown> {
    const order = await ordersRepository.findById(orderId, companyId) as Record<string, unknown> | null;
    if (!order) {
      throw new NotFoundError('Order', orderId);
    }

    if ((order as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot update line on a locked order');
    }

    const existingLine = await ordersRepository.findLineById(lineId);
    if (!existingLine) {
      throw new NotFoundError('Order Line', lineId);
    }

    // Verify line belongs to this order
    const lineHeader = (existingLine as { orderHeader: { id: string } }).orderHeader;
    if (lineHeader.id !== orderId) {
      throw new NotFoundError('Order Line', lineId);
    }

    const data: Record<string, unknown> = { ...input };

    // Recalculate currencies if price/qty/discount changed
    let currenciesData: Prisma.OrderLineCurrencyCreateManyInput[] | undefined;
    const lineRecord = existingLine as Record<string, unknown>;

    if (input.price !== undefined || input.qty1 !== undefined ||
        input.ldisRate1 !== undefined || input.ldisRate2 !== undefined ||
        input.ldisRate3 !== undefined || input.ldisRate4 !== undefined ||
        input.ldisRate5 !== undefined || input.vatRate !== undefined ||
        input.pctRate !== undefined) {
      const price = input.price ?? (lineRecord.price as number);
      const qty1 = input.qty1 ?? (lineRecord.qty1 as number);
      const vatRate = input.vatRate ?? (lineRecord.vatRate as number);
      const pctRate = input.pctRate ?? (lineRecord.pctRate as number);

      const ldisRates = [
        input.ldisRate1 ?? (lineRecord.ldisRate1 as number) ?? 0,
        input.ldisRate2 ?? (lineRecord.ldisRate2 as number) ?? 0,
        input.ldisRate3 ?? (lineRecord.ldisRate3 as number) ?? 0,
        input.ldisRate4 ?? (lineRecord.ldisRate4 as number) ?? 0,
        input.ldisRate5 ?? (lineRecord.ldisRate5 as number) ?? 0,
      ];

      const tdisRates = [
        (order as { tdisRate1: number }).tdisRate1 ?? 0,
        (order as { tdisRate2: number }).tdisRate2 ?? 0,
        (order as { tdisRate3: number }).tdisRate3 ?? 0,
        (order as { tdisRate4: number }).tdisRate4 ?? 0,
        (order as { tdisRate5: number }).tdisRate5 ?? 0,
      ];

      const docCurrencyCode = (order as { docCurrencyCode: string }).docCurrencyCode ?? 'TRY';
      const exchangeRate = (order as { exchangeRate: number }).exchangeRate ?? 1;

      const calc = calculateLineCurrency(
        price,
        qty1,
        ldisRates,
        tdisRates,
        vatRate,
        pctRate,
        docCurrencyCode,
        exchangeRate,
      );

      currenciesData = [
        {
          orderLineId: lineId,
          currencyCode: calc.currencyCode,
          exchangeRate: calc.exchangeRate,
          price: calc.price,
          amount: calc.amount,
          ldiscount1: calc.ldiscount1,
          ldiscount2: calc.ldiscount2,
          ldiscount3: calc.ldiscount3,
          ldiscount4: calc.ldiscount4,
          ldiscount5: calc.ldiscount5,
          tdiscount1: calc.tdiscount1,
          tdiscount2: calc.tdiscount2,
          tdiscount3: calc.tdiscount3,
          tdiscount4: calc.tdiscount4,
          tdiscount5: calc.tdiscount5,
          taxBase: calc.taxBase,
          pct: calc.pct,
          vat: calc.vat,
          vatDeduction: calc.vatDeduction,
          netAmount: calc.netAmount,
        },
      ];
    }

    return ordersRepository.updateLine(lineId, data, currenciesData);
  }

  // -----------------------------------------------------------------------
  // Cancel Order
  // -----------------------------------------------------------------------

  async cancelOrder(id: string, companyId: number, userId?: number): Promise<unknown> {
    const existing = await ordersRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Order', id);
    }

    if ((existing as { isSuspended: boolean }).isSuspended) {
      throw new ValidationError('Order is already suspended/cancelled');
    }

    const data: Prisma.OrderHeaderUpdateManyMutationInput = {
      isSuspended: true,
      ...(userId && { updatedById: userId }),
    };

    return ordersRepository.update(id, companyId, data);
  }

  // -----------------------------------------------------------------------
  // Convert to Invoice
  // -----------------------------------------------------------------------

  async convertToInvoice(
    orderId: string,
    companyId: number,
    userId?: number,
  ): Promise<unknown> {
    const order = await ordersRepository.findById(orderId, companyId) as Record<string, unknown> | null;
    if (!order) {
      throw new NotFoundError('Order', orderId);
    }

    if ((order as { isSuspended: boolean }).isSuspended) {
      throw new ValidationError('Cannot convert a suspended order to invoice');
    }

    const lines = (order as { lines: Array<Record<string, unknown>> }).lines;
    if (!lines || lines.length === 0) {
      throw new ValidationError('Order has no lines to convert');
    }

    // Create invoice from order data in a transaction
    return prisma.$transaction(async (tx) => {
      const crypto = await import('crypto');

      // Generate invoice number
      const year = new Date().getFullYear();
      const prefix = `INV-${year}-`;
      const lastInvoice = await tx.invoiceHeader.findFirst({
        where: {
          companyId,
          invoiceNumber: { startsWith: prefix },
        },
        orderBy: { invoiceNumber: 'desc' },
        select: { invoiceNumber: true },
      });

      let invoiceNumber: string;
      if (!lastInvoice) {
        invoiceNumber = `${prefix}000001`;
      } else {
        const lastSeq = parseInt(lastInvoice.invoiceNumber.replace(prefix, ''), 10) || 0;
        invoiceNumber = `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
      }

      // Map order type to invoice trans type (1: Purchase, 2: Sales, etc.)
      const transTypeCode = (order as { orderTypeCode: number }).orderTypeCode;

      // Create invoice header
      const invoiceHeader = await tx.invoiceHeader.create({
        data: {
          transTypeCode,
          processCode: (order as { processCode: string | null }).processCode,
          invoiceNumber,
          invoiceDate: new Date(),
          operationDate: new Date(),
          isOrderBase: true,
          docCurrencyCode: (order as { docCurrencyCode: string }).docCurrencyCode,
          localCurrencyCode: (order as { localCurrencyCode: string }).localCurrencyCode,
          exchangeRate: (order as { exchangeRate: number }).exchangeRate,
          paymentTerm: (order as { paymentTerm: number }).paymentTerm,
          paymentMethodCode: (order as { paymentMethodCode: string | null }).paymentMethodCode,
          tdisRate1: (order as { tdisRate1: number }).tdisRate1,
          tdisRate2: (order as { tdisRate2: number }).tdisRate2,
          tdisRate3: (order as { tdisRate3: number }).tdisRate3,
          tdisRate4: (order as { tdisRate4: number }).tdisRate4,
          tdisRate5: (order as { tdisRate5: number }).tdisRate5,
          isIncludedVat: (order as { isIncludedVat: boolean }).isIncludedVat,
          isCreditSale: (order as { isCreditSale: boolean }).isCreditSale,
          withholdingTaxTypeCode: (order as { withholdingTaxTypeCode: string | null }).withholdingTaxTypeCode,
          company: { connect: { id: companyId } },
          currentAccount: { connect: { id: (order as { currAccId: number }).currAccId } },
          ...((order as { storeId: number | null }).storeId && {
            store: { connect: { id: (order as { storeId: number }).storeId } },
          }),
          ...((order as { warehouseId: number | null }).warehouseId && {
            warehouse: { connect: { id: (order as { warehouseId: number }).warehouseId } },
          }),
          ...(userId && { createdById: userId }),
        },
        select: { id: true, invoiceNumber: true },
      });

      // Create invoice lines from order lines
      const invoiceLinesData: Prisma.InvoiceLineCreateManyInput[] = [];
      const invoiceLineCurrenciesData: Prisma.InvoiceLineCurrencyCreateManyInput[] = [];

      for (let i = 0; i < lines.length; i++) {
        const orderLine = lines[i];
        const invoiceLineId = crypto.randomUUID();

        invoiceLinesData.push({
          id: invoiceLineId,
          invoiceHeaderId: invoiceHeader.id,
          sortOrder: i + 1,
          itemId: (orderLine as { itemId: number }).itemId,
          colorCode: (orderLine as { colorCode: string | null }).colorCode,
          itemDim1Code: (orderLine as { itemDim1Code: string | null }).itemDim1Code,
          itemDim2Code: (orderLine as { itemDim2Code: string | null }).itemDim2Code,
          itemDim3Code: (orderLine as { itemDim3Code: string | null }).itemDim3Code,
          qty1: (orderLine as { qty1: number }).qty1,
          qty2: (orderLine as { qty2: number }).qty2,
          price: (orderLine as { price: number }).price,
          vatCode: (orderLine as { vatCode: string | null }).vatCode,
          vatRate: (orderLine as { vatRate: number }).vatRate,
          pctCode: (orderLine as { pctCode: string | null }).pctCode,
          pctRate: (orderLine as { pctRate: number }).pctRate,
          ldisRate1: (orderLine as { ldisRate1: number }).ldisRate1,
          ldisRate2: (orderLine as { ldisRate2: number }).ldisRate2,
          ldisRate3: (orderLine as { ldisRate3: number }).ldisRate3,
          ldisRate4: (orderLine as { ldisRate4: number }).ldisRate4,
          ldisRate5: (orderLine as { ldisRate5: number }).ldisRate5,
          salespersonCode: (orderLine as { salespersonCode: string | null }).salespersonCode,
          lineDescription: (orderLine as { lineDescription: string | null }).lineDescription,
          docCurrencyCode: (orderLine as { docCurrencyCode: string | null }).docCurrencyCode,
          priceCurrencyCode: (orderLine as { priceCurrencyCode: string | null }).priceCurrencyCode,
          priceExchangeRate: (orderLine as { priceExchangeRate: number }).priceExchangeRate,
          orderLineId: (orderLine as { id: string }).id,
          batchCode: (orderLine as { batchCode: string | null }).batchCode,
          costCenterCode: (orderLine as { costCenterCode: string | null }).costCenterCode,
        });

        // Copy currencies
        const orderLineCurrencies = (orderLine as { currencies: Array<Record<string, unknown>> }).currencies;
        if (orderLineCurrencies) {
          for (const curr of orderLineCurrencies) {
            invoiceLineCurrenciesData.push({
              invoiceLineId: invoiceLineId,
              currencyCode: curr.currencyCode as string,
              exchangeRate: curr.exchangeRate as number,
              price: curr.price as number,
              amount: curr.amount as number,
              ldiscount1: curr.ldiscount1 as number,
              ldiscount2: curr.ldiscount2 as number,
              ldiscount3: curr.ldiscount3 as number,
              ldiscount4: curr.ldiscount4 as number,
              ldiscount5: curr.ldiscount5 as number,
              tdiscount1: curr.tdiscount1 as number,
              tdiscount2: curr.tdiscount2 as number,
              tdiscount3: curr.tdiscount3 as number,
              tdiscount4: curr.tdiscount4 as number,
              tdiscount5: curr.tdiscount5 as number,
              taxBase: curr.taxBase as number,
              pct: curr.pct as number,
              vat: curr.vat as number,
              vatDeduction: curr.vatDeduction as number,
              netAmount: curr.netAmount as number,
            });
          }
        }
      }

      if (invoiceLinesData.length > 0) {
        await tx.invoiceLine.createMany({ data: invoiceLinesData });
      }

      if (invoiceLineCurrenciesData.length > 0) {
        await tx.invoiceLineCurrency.createMany({ data: invoiceLineCurrenciesData });
      }

      // Mark order lines as closed
      await tx.orderLine.updateMany({
        where: { orderHeaderId: orderId },
        data: { isClosed: true, closedDate: new Date() },
      });

      // Return the created invoice
      return tx.invoiceHeader.findFirst({
        where: { id: invoiceHeader.id },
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
  // Get Order Summary
  // -----------------------------------------------------------------------

  async getOrderSummary(id: string, companyId: number): Promise<unknown> {
    const summary = await ordersRepository.getOrderSummary(id, companyId);
    if (!summary) {
      throw new NotFoundError('Order', id);
    }
    return summary;
  }
}

export const ordersService = new OrdersService();
