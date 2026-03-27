// ============================================================================
// Nebim V3 ERP - Pickings Module: Service Layer
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { pickingsRepository, PickingFilters } from './pickings.repository';
import { CreatePickingInput, UpdatePickingInput, ListPickingsInput } from './pickings.schema';

async function generatePickingNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `PCK-${year}-`;
  const last = await prisma.pickingHeader.findFirst({
    where: { companyId, pickingNumber: { startsWith: prefix } },
    orderBy: { pickingNumber: 'desc' },
    select: { pickingNumber: true },
  });
  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.pickingNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

export class PickingsService {
  async getAll(companyId: number, query: ListPickingsInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: PickingFilters = {
      companyId, search: query.search, currAccId: query.currAccId,
      warehouseId: query.warehouseId, isConfirmed: query.isConfirmed,
      dateFrom: query.dateFrom, dateTo: query.dateTo,
    };
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await pickingsRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const picking = await pickingsRepository.findById(id, companyId);
    if (!picking) throw new NotFoundError('Picking', id);
    return picking;
  }

  async create(companyId: number, input: CreatePickingInput): Promise<unknown> {
    const pickingNumber = input.pickingNumber?.trim() || await generatePickingNumber(companyId);
    const existing = await pickingsRepository.findByPickingNumber(pickingNumber, companyId);
    if (existing) throw new ConflictError(`Picking with number '${pickingNumber}' already exists`);

    const headerData: Prisma.PickingHeaderUncheckedCreateInput = {
      companyId,
      pickingTypeCode: input.pickingTypeCode,
      pickingNumber,
      isReturn: input.isReturn,
      pickingDate: input.pickingDate,
      currAccId: input.currAccId,
      warehouseId: input.warehouseId,
      toWarehouseId: input.toWarehouseId,
      packageNumber: input.packageNumber,
    };

    const linesData: Prisma.PickingLineCreateManyInput[] = input.lines.map((line, i) => ({
      pickingHeaderId: '',
      sortOrder: i + 1,
      itemId: line.itemId,
      colorCode: line.colorCode,
      itemDim1Code: line.itemDim1Code,
      qty1: line.qty1,
      qty2: line.qty2,
      orderLineId: line.orderLineId,
      reserveLineId: line.reserveLineId,
      serialNumber: line.serialNumber,
      batchCode: line.batchCode,
    }));

    return pickingsRepository.create(headerData, linesData);
  }

  async update(id: string, companyId: number, input: UpdatePickingInput): Promise<unknown> {
    await this.getById(id, companyId);
    return pickingsRepository.update(id, input);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await this.getById(id, companyId);
    await pickingsRepository.softDelete(id);
  }

  async confirm(id: string, companyId: number, confirmedBy: string): Promise<unknown> {
    const picking = await this.getById(id, companyId) as { isConfirmed: boolean };
    if (picking.isConfirmed) throw new ValidationError('Picking is already confirmed');
    return pickingsRepository.confirm(id, confirmedBy);
  }
}

export const pickingsService = new PickingsService();
