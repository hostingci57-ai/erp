// ============================================================================
// Nebim V3 ERP - Items Module: Service Layer (Business Logic)
// ============================================================================

import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { itemsRepository, ItemFilters } from './items.repository';
import { CreateItemInput, UpdateItemInput, ListItemsInput } from './items.schema';

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class ItemsService {
  // -----------------------------------------------------------------------
  // Get All Items (paginated + filtered)
  // -----------------------------------------------------------------------

  async getAll(
    companyId: number,
    query: ListItemsInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: ItemFilters = {
      companyId,
      search: query.search,
      itemTypeCode: query.itemTypeCode,
      productTypeCode: query.productTypeCode,
      brandCode: query.brandCode,
      collectionCode: query.collectionCode,
      isBlocked: query.isBlocked,
      useInternet: query.useInternet,
      usePos: query.usePos,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await itemsRepository.findAll(filters, pagination);

    return { data, total, page: query.page, limit: query.limit };
  }

  // -----------------------------------------------------------------------
  // Get Item By ID
  // -----------------------------------------------------------------------

  async getById(id: number, companyId: number): Promise<unknown> {
    const item = await itemsRepository.findById(id, companyId);

    if (!item) {
      throw new NotFoundError('Item', id);
    }

    return item;
  }

  // -----------------------------------------------------------------------
  // Create Item
  // -----------------------------------------------------------------------

  async create(
    companyId: number,
    input: CreateItemInput,
    userId?: number,
  ): Promise<unknown> {
    // Check item code uniqueness within company
    const existing = await itemsRepository.findByCode(input.itemCode, companyId);
    if (existing) {
      throw new ConflictError(`Item with code '${input.itemCode}' already exists in this company`);
    }

    const data = {
      itemCode: input.itemCode,
      itemName: input.itemName,
      itemTypeCode: input.itemTypeCode,
      itemDimTypeCode: input.itemDimTypeCode,
      productTypeCode: input.productTypeCode,
      unitCode1: input.unitCode1,
      unitCode2: input.unitCode2,
      unitConvertRate: input.unitConvertRate,
      useInternet: input.useInternet,
      usePos: input.usePos,
      useSerialNumber: input.useSerialNumber,
      byWeight: input.byWeight,
      useManufacturing: input.useManufacturing,
      useStore: input.useStore,
      useBatch: input.useBatch,
      useRoll: input.useRoll,
      generateSerialNumber: input.generateSerialNumber,
      isBlocked: input.isBlocked,
      supplyPeriod: input.supplyPeriod,
      guaranteePeriod: input.guaranteePeriod,
      shelfLife: input.shelfLife,
      productHierarchyId: input.productHierarchyId,
      brandCode: input.brandCode,
      collectionCode: input.collectionCode,
      itemAccountGrCode: input.itemAccountGrCode,
      itemTaxGrCode: input.itemTaxGrCode,
      itemDiscountGrCode: input.itemDiscountGrCode,
      itemVendorGrCode: input.itemVendorGrCode,
      itemPaymentPlanGrCode: input.itemPaymentPlanGrCode,
      promotionGroupCode: input.promotionGroupCode,
      promotionGroupCode2: input.promotionGroupCode2,
      customsTariffNumberCode: input.customsTariffNumberCode,
      bomEntityCode: input.bomEntityCode,
      maxCcInstallmentCount: input.maxCcInstallmentCount,
      storePriceLevelCode: input.storePriceLevelCode,
      commercialRoleCode: input.commercialRoleCode,
      company: { connect: { id: companyId } },
      ...(userId && { createdBy: { connect: { id: userId } } }),
    };

    return itemsRepository.create(data);
  }

  // -----------------------------------------------------------------------
  // Update Item
  // -----------------------------------------------------------------------

  async update(
    id: number,
    companyId: number,
    input: UpdateItemInput,
    userId?: number,
  ): Promise<unknown> {
    // Verify item exists
    const existing = await itemsRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Item', id);
    }

    const data: Record<string, unknown> = { ...input };
    if (userId) {
      data.updatedById = userId;
    }

    return itemsRepository.update(id, companyId, data);
  }

  // -----------------------------------------------------------------------
  // Delete Item (Soft)
  // -----------------------------------------------------------------------

  async delete(id: number, companyId: number): Promise<void> {
    const existing = await itemsRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Item', id);
    }

    await itemsRepository.softDelete(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Get By Barcode
  // -----------------------------------------------------------------------

  async getByBarcode(barcode: string, companyId: number): Promise<unknown> {
    const result = await itemsRepository.findByBarcode(barcode, companyId);

    if (!result) {
      throw new NotFoundError('Item barcode', barcode);
    }

    return result;
  }

  // -----------------------------------------------------------------------
  // Get Variants
  // -----------------------------------------------------------------------

  async getVariants(itemId: number, companyId: number): Promise<unknown[]> {
    // Verify item exists
    const item = await itemsRepository.findById(itemId, companyId);
    if (!item) {
      throw new NotFoundError('Item', itemId);
    }

    return itemsRepository.getVariants(itemId, companyId);
  }

  // -----------------------------------------------------------------------
  // Get Barcodes
  // -----------------------------------------------------------------------

  async getBarcodes(itemId: number, companyId: number): Promise<unknown[]> {
    const item = await itemsRepository.findById(itemId, companyId);
    if (!item) {
      throw new NotFoundError('Item', itemId);
    }

    return itemsRepository.getBarcodes(itemId, companyId);
  }

  // -----------------------------------------------------------------------
  // Get Stock Levels
  // -----------------------------------------------------------------------

  async getStockLevels(itemId: number, companyId: number): Promise<unknown[]> {
    const item = await itemsRepository.findById(itemId, companyId);
    if (!item) {
      throw new NotFoundError('Item', itemId);
    }

    return itemsRepository.getStockLevels(itemId, companyId);
  }
}

export const itemsService = new ItemsService();
