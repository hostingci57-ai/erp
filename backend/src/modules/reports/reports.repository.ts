// ============================================================================
// Nebim V3 ERP - Reports Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';

export class ReportsRepository {
  // --- Dashboard ---

  async getDashboard(companyId: number): Promise<unknown> {
    const [totalOrders, totalInvoices, totalShipments] = await prisma.$transaction([
      prisma.orderHeader.count({ where: { companyId } }),
      prisma.invoiceHeader.count({ where: { companyId } }),
      prisma.shipmentHeader.count({ where: { companyId } }),
    ]);

    // Receivables: invoices with invoiceTypeCode 1 (sales)
    const receivables = await prisma.invoiceHeader.aggregate({
      where: { companyId, invoiceTypeCode: 1 },
      _sum: { exchangeRate: true },
    });

    // Payables: invoices with invoiceTypeCode 3 (purchase)
    const payables = await prisma.invoiceHeader.aggregate({
      where: { companyId, invoiceTypeCode: 3 },
      _sum: { exchangeRate: true },
    });

    return {
      totalOrders,
      totalInvoices,
      totalShipments,
      receivables: receivables._sum.exchangeRate ?? 0,
      payables: payables._sum.exchangeRate ?? 0,
    };
  }

  // --- Sales Report ---

  async getSalesReportByDate(companyId: number, dateFrom?: Date, dateTo?: Date): Promise<unknown[]> {
    const where: Prisma.InvoiceHeaderWhereInput = { companyId, invoiceTypeCode: 1 };
    if (dateFrom || dateTo) {
      where.invoiceDate = {};
      if (dateFrom) (where.invoiceDate as Prisma.DateTimeFilter).gte = dateFrom;
      if (dateTo) (where.invoiceDate as Prisma.DateTimeFilter).lte = dateTo;
    }

    const invoices = await prisma.invoiceHeader.findMany({
      where,
      select: {
        invoiceDate: true,
        docCurrencyCode: true,
        lines: {
          select: {
            qty1: true,
            price: true,
          },
        },
      },
      orderBy: { invoiceDate: 'asc' },
    });

    return invoices.map((inv) => {
      const totalAmount = inv.lines.reduce((sum, l) => sum + (l.qty1 ?? 0) * Number(l.price ?? 0), 0);
      return {
        date: inv.invoiceDate,
        currency: inv.docCurrencyCode,
        totalAmount: Math.round(totalAmount * 100) / 100,
        lineCount: inv.lines.length,
      };
    });
  }

  async getSalesReportByProduct(companyId: number, dateFrom?: Date, dateTo?: Date): Promise<unknown[]> {
    const where: Prisma.InvoiceLineWhereInput = {
      invoiceHeader: {
        companyId,
        invoiceTypeCode: 1,
        ...(dateFrom || dateTo
          ? { invoiceDate: { ...(dateFrom && { gte: dateFrom }), ...(dateTo && { lte: dateTo }) } }
          : {}),
      },
    };

    const lines = await prisma.invoiceLine.findMany({
      where,
      select: {
        itemId: true,
        qty1: true,
        price: true,
        item: { select: { itemCode: true, itemName: true } },
      },
    });

    const productMap = new Map<number, { itemCode: string; itemName: string; totalQty: number; totalAmount: number }>();
    for (const line of lines) {
      if (!line.itemId) continue;
      const existing = productMap.get(line.itemId);
      const amt = (line.qty1 ?? 0) * Number(line.price ?? 0);
      if (existing) {
        existing.totalQty += line.qty1 ?? 0;
        existing.totalAmount += amt;
      } else {
        productMap.set(line.itemId, {
          itemCode: line.item?.itemCode ?? '',
          itemName: line.item?.itemName ?? '',
          totalQty: line.qty1 ?? 0,
          totalAmount: amt,
        });
      }
    }

    return Array.from(productMap.values()).map((p) => ({
      ...p,
      totalAmount: Math.round(p.totalAmount * 100) / 100,
    }));
  }

  async getSalesReportByCustomer(companyId: number, dateFrom?: Date, dateTo?: Date): Promise<unknown[]> {
    const where: Prisma.InvoiceHeaderWhereInput = { companyId, invoiceTypeCode: 1 };
    if (dateFrom || dateTo) {
      where.invoiceDate = {};
      if (dateFrom) (where.invoiceDate as Prisma.DateTimeFilter).gte = dateFrom;
      if (dateTo) (where.invoiceDate as Prisma.DateTimeFilter).lte = dateTo;
    }

    const invoices = await prisma.invoiceHeader.findMany({
      where,
      select: {
        currAccId: true,
        currentAccount: { select: { currAccCode: true, currAccDescription: true } },
        lines: { select: { qty1: true, price: true } },
      },
    });

    const customerMap = new Map<number, { currAccCode: string; currAccDescription: string; invoiceCount: number; totalAmount: number }>();
    for (const inv of invoices) {
      if (!inv.currAccId) continue;
      const totalAmount = inv.lines.reduce((sum, l) => sum + (l.qty1 ?? 0) * Number(l.price ?? 0), 0);
      const existing = customerMap.get(inv.currAccId);
      if (existing) {
        existing.invoiceCount += 1;
        existing.totalAmount += totalAmount;
      } else {
        customerMap.set(inv.currAccId, {
          currAccCode: inv.currentAccount?.currAccCode ?? '',
          currAccDescription: inv.currentAccount?.currAccDescription ?? '',
          invoiceCount: 1,
          totalAmount,
        });
      }
    }

    return Array.from(customerMap.values()).map((c) => ({
      ...c,
      totalAmount: Math.round(c.totalAmount * 100) / 100,
    }));
  }

  // --- Inventory Report ---

  async getInventoryReport(companyId: number, warehouseId?: number, itemId?: number): Promise<unknown[]> {
    const where: Prisma.ItemStockLevelWhereInput = {};
    if (warehouseId !== undefined) where.warehouseId = warehouseId;
    if (itemId !== undefined) where.itemId = itemId;

    const stocks = await prisma.itemStockLevel.findMany({
      where,
      include: {
        item: { select: { id: true, itemCode: true, itemName: true } },
        warehouse: { select: { id: true, warehouseCode: true, warehouseName: true } },
      },
      orderBy: [{ itemId: 'asc' }, { warehouseId: 'asc' }],
    });

    return stocks;
  }
}

export const reportsRepository = new ReportsRepository();
