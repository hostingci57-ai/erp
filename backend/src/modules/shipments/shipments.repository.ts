// ============================================================================
// Nebim V3 ERP - Shipments Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ShipmentFilters {
  companyId: number;
  search?: string;
  currAccId?: number;
  warehouseId?: number;
  transTypeCode?: number;
  isReturn?: boolean;
  dateFrom?: Date;
  dateTo?: Date;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class ShipmentsRepository {
  private buildWhere(filters: ShipmentFilters): Prisma.ShipmentHeaderWhereInput {
    const where: Prisma.ShipmentHeaderWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { shippingNumber: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.currAccId !== undefined) where.currAccId = filters.currAccId;
    if (filters.warehouseId !== undefined) where.warehouseId = filters.warehouseId;
    if (filters.transTypeCode !== undefined) where.transTypeCode = filters.transTypeCode;
    if (filters.isReturn !== undefined) where.isReturn = filters.isReturn;

    if (filters.dateFrom || filters.dateTo) {
      where.shippingDate = {};
      if (filters.dateFrom) (where.shippingDate as Prisma.DateTimeFilter).gte = filters.dateFrom;
      if (filters.dateTo) (where.shippingDate as Prisma.DateTimeFilter).lte = filters.dateTo;
    }

    return where;
  }

  async findAll(
    filters: ShipmentFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.shipmentHeader.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          transTypeCode: true,
          shippingNumber: true,
          isReturn: true,
          shippingDate: true,
          description: true,
          isTransferApproved: true,
          isOrderBase: true,
          createdAt: true,
          currentAccount: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
          warehouse: {
            select: { id: true, warehouseCode: true, warehouseName: true },
          },
          toWarehouse: {
            select: { id: true, warehouseCode: true, warehouseName: true },
          },
          _count: { select: { lines: true } },
        },
      }),
      prisma.shipmentHeader.count({ where }),
    ]);

    return { data, total };
  }

  async findById(id: string, companyId: number): Promise<unknown | null> {
    return prisma.shipmentHeader.findFirst({
      where: { id, companyId },
      include: {
        currentAccount: {
          select: { id: true, currAccCode: true, currAccDescription: true },
        },
        store: {
          select: { id: true, storeCode: true, storeName: true },
        },
        warehouse: {
          select: { id: true, warehouseCode: true, warehouseName: true },
        },
        toWarehouse: {
          select: { id: true, warehouseCode: true, warehouseName: true },
        },
        lines: {
          orderBy: { sortOrder: 'asc' },
          include: {
            item: {
              select: { id: true, itemCode: true, itemName: true },
            },
          },
        },
      },
    });
  }

  async create(
    headerData: Prisma.ShipmentHeaderCreateInput,
    linesData: Prisma.ShipmentLineCreateManyInput[],
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const header = await tx.shipmentHeader.create({
        data: headerData,
        select: { id: true, shippingNumber: true },
      });

      if (linesData.length > 0) {
        const lines = linesData.map((l) => ({ ...l, shipmentHeaderId: header.id }));
        await tx.shipmentLine.createMany({ data: lines });
      }

      return tx.shipmentHeader.findFirst({
        where: { id: header.id },
        include: {
          currentAccount: {
            select: { id: true, currAccCode: true, currAccDescription: true },
          },
          lines: {
            orderBy: { sortOrder: 'asc' },
            include: {
              item: { select: { id: true, itemCode: true, itemName: true } },
            },
          },
        },
      });
    });
  }

  async update(
    id: string,
    companyId: number,
    data: Prisma.ShipmentHeaderUpdateManyMutationInput,
  ): Promise<unknown> {
    await prisma.shipmentHeader.updateMany({ where: { id, companyId }, data });
    return this.findById(id, companyId);
  }

  async softDelete(id: string, companyId: number): Promise<void> {
    await prisma.shipmentHeader.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  async approveTransfer(id: string, companyId: number): Promise<unknown> {
    await prisma.shipmentHeader.updateMany({
      where: { id, companyId },
      data: {
        isTransferApproved: true,
        transferApprovedDate: new Date(),
      },
    });
    return this.findById(id, companyId);
  }

  async findByShippingNumber(shippingNumber: string, companyId: number): Promise<unknown | null> {
    return prisma.shipmentHeader.findFirst({
      where: { shippingNumber, companyId },
      select: { id: true, shippingNumber: true },
    });
  }
}

export const shipmentsRepository = new ShipmentsRepository();
