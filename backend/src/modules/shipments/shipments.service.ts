// ============================================================================
// Nebim V3 ERP - Shipments Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { shipmentsRepository, ShipmentFilters } from './shipments.repository';
import {
  CreateShipmentInput,
  UpdateShipmentInput,
  ListShipmentsInput,
} from './shipments.schema';

// ---------------------------------------------------------------------------
// Auto number generator
// ---------------------------------------------------------------------------

async function generateShippingNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `SHP-${year}-`;

  const last = await prisma.shipmentHeader.findFirst({
    where: { companyId, shippingNumber: { startsWith: prefix } },
    orderBy: { shippingNumber: 'desc' },
    select: { shippingNumber: true },
  });

  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.shippingNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class ShipmentsService {
  async getAll(
    companyId: number,
    query: ListShipmentsInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: ShipmentFilters = {
      companyId,
      search: query.search,
      currAccId: query.currAccId,
      warehouseId: query.warehouseId,
      transTypeCode: query.transTypeCode,
      isReturn: query.isReturn,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await shipmentsRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const shipment = await shipmentsRepository.findById(id, companyId);
    if (!shipment) throw new NotFoundError('Shipment', id);
    return shipment;
  }

  async create(
    companyId: number,
    input: CreateShipmentInput,
    userId?: number,
  ): Promise<unknown> {
    const shippingNumber = input.shippingNumber?.trim() || await generateShippingNumber(companyId);

    const existing = await shipmentsRepository.findByShippingNumber(shippingNumber, companyId);
    if (existing) {
      throw new ConflictError(`Shipment with number '${shippingNumber}' already exists`);
    }

    const headerData: Prisma.ShipmentHeaderCreateInput = {
      transTypeCode: input.transTypeCode,
      processCode: input.processCode,
      shippingNumber,
      isReturn: input.isReturn,
      shippingDate: input.shippingDate,
      shippingTime: input.shippingTime,
      operationDate: input.operationDate,
      description: input.description,
      shipmentMethodCode: input.shipmentMethodCode,
      shippingAddressId: input.shippingAddressId,
      billingAddressId: input.billingAddressId,
      deliveryCompanyCode: input.deliveryCompanyCode,
      isOrderBase: input.isOrderBase,
      customerAsnNumber: input.customerAsnNumber,
      company: { connect: { id: companyId } },
      ...(input.currAccId && { currentAccount: { connect: { id: input.currAccId } } }),
      ...(input.storeId && { store: { connect: { id: input.storeId } } }),
      ...(input.warehouseId && { warehouse: { connect: { id: input.warehouseId } } }),
      ...(input.toWarehouseId && { toWarehouse: { connect: { id: input.toWarehouseId } } }),
      ...(userId && { createdById: userId }),
    };

    const linesData: Prisma.ShipmentLineCreateManyInput[] = input.lines.map((line, i) => ({
      shipmentHeaderId: '', // set in repository
      sortOrder: i + 1,
      itemId: line.itemId,
      colorCode: line.colorCode,
      itemDim1Code: line.itemDim1Code,
      itemDim2Code: line.itemDim2Code,
      itemDim3Code: line.itemDim3Code,
      qty1: line.qty1,
      qty2: line.qty2,
      orderLineId: line.orderLineId,
      pickingLineId: line.pickingLineId,
      price: line.price,
      priceCurrencyCode: line.priceCurrencyCode,
      isInvoiced: line.isInvoiced,
      batchCode: line.batchCode,
      serialNumber: line.serialNumber,
    }));

    return shipmentsRepository.create(headerData, linesData);
  }

  async update(
    id: string,
    companyId: number,
    input: UpdateShipmentInput,
    userId?: number,
  ): Promise<unknown> {
    await this.getById(id, companyId);

    const data: Prisma.ShipmentHeaderUpdateManyMutationInput = {};
    if (input.shippingDate !== undefined) data.shippingDate = input.shippingDate;
    if (input.shippingTime !== undefined) data.shippingTime = input.shippingTime;
    if (input.operationDate !== undefined) data.operationDate = input.operationDate;
    if (input.description !== undefined) data.description = input.description;
    if (input.shipmentMethodCode !== undefined) data.shipmentMethodCode = input.shipmentMethodCode;
    if (input.deliveryCompanyCode !== undefined) data.deliveryCompanyCode = input.deliveryCompanyCode;
    if (input.customerAsnNumber !== undefined) data.customerAsnNumber = input.customerAsnNumber;

    return shipmentsRepository.update(id, companyId, data);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await this.getById(id, companyId);
    await shipmentsRepository.softDelete(id, companyId);
  }

  async approveTransfer(id: string, companyId: number): Promise<unknown> {
    const shipment = await this.getById(id, companyId) as { isTransferApproved: boolean };
    if (shipment.isTransferApproved) {
      throw new ValidationError('Transfer is already approved');
    }
    return shipmentsRepository.approveTransfer(id, companyId);
  }

  async convertToInvoice(id: string, companyId: number, userId?: number): Promise<unknown> {
    const shipment = await shipmentsRepository.findById(id, companyId) as {
      id: string;
      lines: Array<{ isInvoiced: boolean }>;
    } | null;

    if (!shipment) throw new NotFoundError('Shipment', id);

    const allInvoiced = shipment.lines.every((l) => l.isInvoiced);
    if (allInvoiced) {
      throw new ValidationError('All shipment lines are already invoiced');
    }

    // Mark lines as invoiced
    await prisma.shipmentLine.updateMany({
      where: { shipmentHeaderId: id, isInvoiced: false },
      data: { isInvoiced: true },
    });

    return shipmentsRepository.findById(id, companyId);
  }
}

export const shipmentsService = new ShipmentsService();
