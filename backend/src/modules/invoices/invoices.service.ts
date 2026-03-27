// ============================================================================
// Nebim V3 ERP - Invoices Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError, AppError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { invoicesRepository, InvoiceFilters } from './invoices.repository';
import {
  CreateInvoiceInput,
  UpdateInvoiceInput,
  ListInvoicesInput,
} from './invoices.schema';

// ---------------------------------------------------------------------------
// Nebim 5-tier discount formula (shared with orders)
// price * (1 - dis1/100) * (1 - dis2/100) * ... * qty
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
  stoppageAmount: number;
}

function calculateLineCurrency(
  price: number,
  qty: number,
  ldisRates: number[],
  tdisRates: number[],
  vatRate: number,
  pctRate: number,
  stoppageRate: number,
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

  // Stoppage (tevkifat)
  const stoppageAmount = Math.round(vatAmount * (stoppageRate / 100) * 100) / 100;

  // VAT deduction (withholding)
  const vatDeduction = stoppageAmount;

  // Net amount = taxBase + pct + vat - stoppage
  const netAmount = Math.round((taxBase + pctAmount + vatAmount - stoppageAmount) * 100) / 100;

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
    vatDeduction,
    netAmount,
    stoppageAmount,
  };
}

// ---------------------------------------------------------------------------
// Auto invoice number generator
// ---------------------------------------------------------------------------

async function generateInvoiceNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `INV-${year}-`;

  const lastInvoice = await prisma.invoiceHeader.findFirst({
    where: {
      companyId,
      invoiceNumber: { startsWith: prefix },
    },
    orderBy: { invoiceNumber: 'desc' },
    select: { invoiceNumber: true },
  });

  if (!lastInvoice) {
    return `${prefix}000001`;
  }

  const lastSeq = parseInt(lastInvoice.invoiceNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class InvoicesService {
  // -----------------------------------------------------------------------
  // Get All Invoices (paginated + filtered)
  // -----------------------------------------------------------------------

  async getAll(
    companyId: number,
    query: ListInvoicesInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: InvoiceFilters = {
      companyId,
      search: query.search,
      currAccId: query.currAccId,
      transTypeCode: query.transTypeCode,
      storeId: query.storeId,
      warehouseId: query.warehouseId,
      isReturn: query.isReturn,
      isPostingJournal: query.isPostingJournal,
      eInvoiceStatusCode: query.eInvoiceStatusCode,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      docCurrencyCode: query.docCurrencyCode,
      isOrderBase: query.isOrderBase,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await invoicesRepository.findAll(filters, pagination);

    return { data, total, page: query.page, limit: query.limit };
  }

  // -----------------------------------------------------------------------
  // Get Invoice By ID
  // -----------------------------------------------------------------------

  async getById(id: string, companyId: number): Promise<unknown> {
    const invoice = await invoicesRepository.findById(id, companyId);

    if (!invoice) {
      throw new NotFoundError('Invoice', id);
    }

    return invoice;
  }

  // -----------------------------------------------------------------------
  // Create Invoice
  // -----------------------------------------------------------------------

  async create(
    companyId: number,
    input: CreateInvoiceInput,
    userId?: number,
  ): Promise<unknown> {
    // Auto-generate invoice number if not provided
    const invoiceNumber = input.invoiceNumber?.trim() || await generateInvoiceNumber(companyId);

    // Check uniqueness
    const existing = await invoicesRepository.findByInvoiceNumber(invoiceNumber, companyId);
    if (existing) {
      throw new ConflictError(`Invoice with number '${invoiceNumber}' already exists`);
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

    const stoppageRate = input.stoppageRate;

    // Prepare lines and currencies
    const linesData: Prisma.InvoiceLineCreateManyInput[] = [];
    const lineCurrenciesData: Prisma.InvoiceLineCurrencyCreateManyInput[] = [];

    const crypto = await import('crypto');

    for (let i = 0; i < input.lines.length; i++) {
      const line = input.lines[i];
      const lineId = crypto.randomUUID();

      linesData.push({
        id: lineId,
        invoiceHeaderId: '', // Will be set after header creation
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
        salespersonCode: line.salespersonCode,
        lineDescription: line.lineDescription,
        usedBarcode: line.usedBarcode,
        docCurrencyCode: input.docCurrencyCode,
        priceCurrencyCode: line.priceCurrencyCode ?? input.docCurrencyCode,
        priceExchangeRate: line.priceExchangeRate,
        orderLineId: line.orderLineId,
        shipmentLineId: line.shipmentLineId,
        batchCode: line.batchCode,
        serialNumber: line.serialNumber,
        costCenterCode: line.costCenterCode,
        sectionCode: line.sectionCode,
        returnReasonCode: line.returnReasonCode,
        manufactureDate: line.manufactureDate,
        expiryDate: line.expiryDate,
        withholdingTaxTypeCode: line.withholdingTaxTypeCode,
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
        stoppageRate,
        input.docCurrencyCode,
        input.exchangeRate,
      );

      lineCurrenciesData.push({
        invoiceLineId: lineId,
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
        stoppageAmount: calc.stoppageAmount,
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
          stoppageRate,
          input.localCurrencyCode,
          1,
        );

        lineCurrenciesData.push({
          invoiceLineId: lineId,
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
          stoppageAmount: localCalc.stoppageAmount,
        });
      }
    }

    // Build header create input
    const headerData: Prisma.InvoiceHeaderCreateInput = {
      transTypeCode: input.transTypeCode,
      processCode: input.processCode,
      invoiceNumber,
      isReturn: input.isReturn,
      invoiceDate: input.invoiceDate,
      invoiceTime: input.invoiceTime,
      operationDate: input.operationDate,
      journalDate: input.journalDate,
      series: input.series,
      seriesNumber: input.seriesNumber,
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
      isOrderBase: input.isOrderBase,
      isShipmentBase: input.isShipmentBase,
      isCreditSale: input.isCreditSale,
      isIncludedVat: input.isIncludedVat,
      isSalesViaInternet: input.isSalesViaInternet,
      isPostingJournal: input.isPostingJournal,
      stoppageRate: input.stoppageRate,
      taxExemptionCode: input.taxExemptionCode,
      taxTypeCode: input.taxTypeCode,
      withholdingTaxTypeCode: input.withholdingTaxTypeCode,
      documentTypeCode: input.documentTypeCode,
      einvoiceNumber: input.eInvoiceNumber,
      invoiceTypeCode: input.invoiceTypeCode,
      sendInvoiceByEmail: input.sendInvoiceByEmail,
      emailAddress: input.emailAddress,
      sendInvoiceBySms: input.sendInvoiceBySms,
      gsmNo: input.gsmNo,
      company: { connect: { id: companyId } },
      currentAccount: { connect: { id: input.currAccId } },
      ...(input.storeId && { store: { connect: { id: input.storeId } } }),
      ...(input.warehouseId && { warehouse: { connect: { id: input.warehouseId } } }),
      ...(userId && { createdById: userId }),
    };

    // Use a transaction to create everything atomically
    return prisma.$transaction(async (tx) => {
      // 1. Create header
      const header = await tx.invoiceHeader.create({
        data: headerData,
        select: { id: true, invoiceNumber: true },
      });

      // 2. Update line data with actual header ID
      const finalLinesData = linesData.map((line) => ({
        ...line,
        invoiceHeaderId: header.id,
      }));

      // 3. Create lines
      if (finalLinesData.length > 0) {
        await tx.invoiceLine.createMany({ data: finalLinesData });
      }

      // 4. Create line currencies
      if (lineCurrenciesData.length > 0) {
        await tx.invoiceLineCurrency.createMany({ data: lineCurrenciesData });
      }

      // 5. Return full invoice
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
  // Update Invoice
  // -----------------------------------------------------------------------

  async update(
    id: string,
    companyId: number,
    input: UpdateInvoiceInput,
    userId?: number,
  ): Promise<unknown> {
    const existing = await invoicesRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Invoice', id);
    }

    // Check if locked
    if ((existing as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot update a locked invoice');
    }

    // Check if already posted to journal
    if ((existing as { isPostingJournal: boolean }).isPostingJournal) {
      throw new ValidationError('Cannot update an invoice that has been posted to journal');
    }

    const data: Record<string, unknown> = { ...input };
    if (userId) {
      data.updatedById = userId;
    }

    return invoicesRepository.update(id, companyId, data);
  }

  // -----------------------------------------------------------------------
  // Delete Invoice (Soft)
  // -----------------------------------------------------------------------

  async delete(id: string, companyId: number): Promise<void> {
    const existing = await invoicesRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Invoice', id);
    }

    if ((existing as { isLocked: boolean }).isLocked) {
      throw new ValidationError('Cannot delete a locked invoice');
    }

    if ((existing as { isPostingJournal: boolean }).isPostingJournal) {
      throw new ValidationError('Cannot delete an invoice that has been posted to journal');
    }

    await invoicesRepository.softDelete(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Post to Journal
  // -----------------------------------------------------------------------

  async postToJournal(id: string, companyId: number, userId?: number): Promise<unknown> {
    const existing = await invoicesRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Invoice', id);
    }

    if ((existing as { isPostingJournal: boolean }).isPostingJournal) {
      throw new ConflictError('Invoice has already been posted to journal');
    }

    if ((existing as { isSuspended: boolean }).isSuspended) {
      throw new ValidationError('Cannot post a suspended invoice to journal');
    }

    // Verify invoice has lines
    const lines = (existing as { lines: unknown[] }).lines;
    if (!lines || lines.length === 0) {
      throw new ValidationError('Cannot post an invoice with no lines to journal');
    }

    return invoicesRepository.postToJournal(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Send e-Invoice (stub)
  // -----------------------------------------------------------------------

  async sendEInvoice(id: string, companyId: number): Promise<unknown> {
    const existing = await invoicesRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Invoice', id);
    }

    const einvoiceStatusCode = (existing as { einvoiceStatusCode: number | null }).einvoiceStatusCode;

    // Check if already sent
    if (einvoiceStatusCode && einvoiceStatusCode >= 2) {
      throw new ConflictError('e-Invoice has already been sent');
    }

    // Validate invoice is posted
    if (!(existing as { isPostingJournal: boolean }).isPostingJournal) {
      throw new ValidationError('Invoice must be posted to journal before sending e-Invoice');
    }

    // TODO: Integrate with e-Invoice provider (GIB / Entegrator)
    // For now, update status to "Sent" (statusCode: 2)
    // Status codes: 0=Draft, 1=Ready, 2=Sent, 3=Accepted, 4=Rejected

    const einvoiceNumber = (existing as { einvoiceNumber: string | null }).einvoiceNumber
      || `GIB${new Date().getFullYear()}${String(Date.now()).slice(-9)}`;

    return invoicesRepository.updateEInvoiceStatus(id, companyId, 2, einvoiceNumber);
  }

  // -----------------------------------------------------------------------
  // Get Invoice Totals
  // -----------------------------------------------------------------------

  async getInvoiceTotals(id: string, companyId: number): Promise<unknown> {
    const totals = await invoicesRepository.getInvoiceTotals(id, companyId);
    if (!totals) {
      throw new NotFoundError('Invoice', id);
    }
    return totals;
  }
}

export const invoicesService = new InvoicesService();
