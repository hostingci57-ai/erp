// ============================================================================
// Nebim V3 ERP - Items Module: Repository (Prisma Data Access)
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface ItemFilters {
  companyId: number;
  search?: string;
  itemTypeCode?: number;
  productTypeCode?: number;
  brandCode?: string;
  collectionCode?: string;
  isBlocked?: boolean;
  useInternet?: boolean;
  usePos?: boolean;
}

// ---------------------------------------------------------------------------
// Repository
// ---------------------------------------------------------------------------

export class ItemsRepository {
  // -----------------------------------------------------------------------
  // Build WHERE clause
  // -----------------------------------------------------------------------

  private buildWhere(filters: ItemFilters): Prisma.ItemWhereInput {
    const where: Prisma.ItemWhereInput = {
      companyId: filters.companyId,
    };

    if (filters.search) {
      where.OR = [
        { itemCode: { contains: filters.search, mode: 'insensitive' } },
        { itemName: { contains: filters.search, mode: 'insensitive' } },
        { brandCode: { contains: filters.search, mode: 'insensitive' } },
      ];
    }

    if (filters.itemTypeCode !== undefined) {
      where.itemTypeCode = filters.itemTypeCode;
    }

    if (filters.productTypeCode !== undefined) {
      where.productTypeCode = filters.productTypeCode;
    }

    if (filters.brandCode) {
      where.brandCode = filters.brandCode;
    }

    if (filters.collectionCode) {
      where.collectionCode = filters.collectionCode;
    }

    if (filters.isBlocked !== undefined) {
      where.isBlocked = filters.isBlocked;
    }

    if (filters.useInternet !== undefined) {
      where.useInternet = filters.useInternet;
    }

    if (filters.usePos !== undefined) {
      where.usePos = filters.usePos;
    }

    return where;
  }

  // -----------------------------------------------------------------------
  // Find All (paginated + filtered)
  // -----------------------------------------------------------------------

  async findAll(
    filters: ItemFilters,
    pagination: PaginationParams,
  ): Promise<{ data: unknown[]; total: number }> {
    const where = this.buildWhere(filters);
    const { skip, take, orderBy } = toSkipTake(pagination);

    const [data, total] = await prisma.$transaction([
      prisma.item.findMany({
        where,
        skip,
        take,
        orderBy,
        select: {
          id: true,
          itemCode: true,
          itemName: true,
          itemTypeCode: true,
          productTypeCode: true,
          brandCode: true,
          collectionCode: true,
          unitCode1: true,
          unitCode2: true,
          useInternet: true,
          usePos: true,
          useSerialNumber: true,
          byWeight: true,
          isBlocked: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.item.count({ where }),
    ]);

    return { data, total };
  }

  // -----------------------------------------------------------------------
  // Find By ID (with full details)
  // -----------------------------------------------------------------------

  async findById(id: number, companyId: number): Promise<unknown | null> {
    return prisma.item.findFirst({
      where: { id, companyId },
      include: {
        variants: {
          where: { isBlocked: false },
          select: {
            id: true,
            colorCode: true,
            itemDim1Code: true,
            itemDim2Code: true,
            itemDim3Code: true,
            barcode: true,
            isBlocked: true,
            createdAt: true,
          },
        },
        barcodes: {
          select: {
            id: true,
            barcode: true,
            barcodeTypeCode: true,
            colorCode: true,
            itemDim1Code: true,
            itemDim2Code: true,
            itemDim3Code: true,
            unitCode: true,
            createdAt: true,
          },
        },
        stockLevels: {
          select: {
            id: true,
            warehouseId: true,
            colorCode: true,
            itemDim1Code: true,
            itemDim2Code: true,
            itemDim3Code: true,
            minimumQty: true,
            maximumQty: true,
            warningLevel: true,
            warehouse: {
              select: {
                id: true,
                warehouseCode: true,
                warehouseName: true,
              },
            },
          },
        },
        descriptions: {
          select: {
            languageCode: true,
            itemDescription: true,
          },
        },
        images: {
          select: {
            id: true,
            colorCode: true,
            imageUrl: true,
            sortOrder: true,
            isDefault: true,
          },
          orderBy: { sortOrder: 'asc' },
        },
        productType: {
          select: {
            productTypeCode: true,
            productTypeName: true,
          },
        },
        collection: {
          select: {
            collectionCode: true,
            collectionName: true,
          },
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
  // Create
  // -----------------------------------------------------------------------

  async create(
    data: Prisma.ItemCreateInput,
  ): Promise<unknown> {
    return prisma.item.create({
      data,
      select: {
        id: true,
        itemCode: true,
        itemName: true,
        itemTypeCode: true,
        productTypeCode: true,
        brandCode: true,
        unitCode1: true,
        unitCode2: true,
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
    data: Prisma.ItemUpdateInput,
  ): Promise<unknown> {
    // updateMany returns count due to soft-delete middleware
    await prisma.item.updateMany({
      where: { id, companyId },
      data: data as Prisma.ItemUpdateManyMutationInput,
    });

    return this.findById(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Soft Delete
  // -----------------------------------------------------------------------

  async softDelete(id: number, companyId: number): Promise<void> {
    await prisma.item.updateMany({
      where: { id, companyId },
      data: { deletedAt: new Date() },
    });
  }

  // -----------------------------------------------------------------------
  // Find by item code (for uniqueness check)
  // -----------------------------------------------------------------------

  async findByCode(itemCode: string, companyId: number): Promise<unknown | null> {
    return prisma.item.findFirst({
      where: { itemCode, companyId },
      select: { id: true, itemCode: true },
    });
  }

  // -----------------------------------------------------------------------
  // Find by barcode
  // -----------------------------------------------------------------------

  async findByBarcode(barcode: string, companyId: number): Promise<unknown | null> {
    const barcodeRecord = await prisma.itemBarcode.findFirst({
      where: { barcode },
      include: {
        item: {
          select: {
            id: true,
            itemCode: true,
            itemName: true,
            companyId: true,
            isBlocked: true,
          },
        },
      },
    });

    if (!barcodeRecord || (barcodeRecord.item as { companyId: number }).companyId !== companyId) {
      return null;
    }

    return barcodeRecord;
  }

  // -----------------------------------------------------------------------
  // Get variants for item
  // -----------------------------------------------------------------------

  async getVariants(itemId: number, companyId: number): Promise<unknown[]> {
    // First verify item belongs to company
    const item = await prisma.item.findFirst({
      where: { id: itemId, companyId },
      select: { id: true },
    });

    if (!item) return [];

    return prisma.itemVariant.findMany({
      where: { itemId },
      select: {
        id: true,
        colorCode: true,
        itemDim1Code: true,
        itemDim2Code: true,
        itemDim3Code: true,
        barcode: true,
        isBlocked: true,
        createdAt: true,
        color: {
          select: { colorCode: true, colorName: true },
        },
      },
      orderBy: { id: 'asc' },
    });
  }

  // -----------------------------------------------------------------------
  // Get barcodes for item
  // -----------------------------------------------------------------------

  async getBarcodes(itemId: number, companyId: number): Promise<unknown[]> {
    const item = await prisma.item.findFirst({
      where: { id: itemId, companyId },
      select: { id: true },
    });

    if (!item) return [];

    return prisma.itemBarcode.findMany({
      where: { itemId },
      select: {
        id: true,
        barcode: true,
        barcodeTypeCode: true,
        colorCode: true,
        itemDim1Code: true,
        itemDim2Code: true,
        itemDim3Code: true,
        unitCode: true,
        createdAt: true,
      },
      orderBy: { id: 'asc' },
    });
  }

  // -----------------------------------------------------------------------
  // Get stock levels for item
  // -----------------------------------------------------------------------

  async getStockLevels(itemId: number, companyId: number): Promise<unknown[]> {
    const item = await prisma.item.findFirst({
      where: { id: itemId, companyId },
      select: { id: true },
    });

    if (!item) return [];

    return prisma.itemStockLevel.findMany({
      where: { itemId },
      select: {
        id: true,
        warehouseId: true,
        colorCode: true,
        itemDim1Code: true,
        itemDim2Code: true,
        itemDim3Code: true,
        minimumQty: true,
        maximumQty: true,
        warningLevel: true,
        warehouse: {
          select: {
            id: true,
            warehouseCode: true,
            warehouseName: true,
          },
        },
      },
      orderBy: { warehouseId: 'asc' },
    });
  }
}

export const itemsRepository = new ItemsRepository();
