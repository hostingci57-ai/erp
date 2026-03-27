// ============================================================================
// Nebim V3 ERP - Price Lists Module: Service Layer
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { priceListsRepository, PriceListFilters } from './price-lists.repository';
import { CreatePriceListInput, UpdatePriceListInput, ListPriceListsInput } from './price-lists.schema';

async function generatePriceListNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `PRL-${year}-`;
  const last = await prisma.priceListHeader.findFirst({
    where: { companyId, priceListNumber: { startsWith: prefix } },
    orderBy: { priceListNumber: 'desc' },
    select: { priceListNumber: true },
  });
  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.priceListNumber?.replace(prefix, '') ?? '0', 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

export class PriceListsService {
  async getAll(companyId: number, query: ListPriceListsInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: PriceListFilters = { companyId, search: query.search, isConfirmed: query.isConfirmed, docCurrencyCode: query.docCurrencyCode };
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await priceListsRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const pl = await priceListsRepository.findById(id, companyId);
    if (!pl) throw new NotFoundError('Price List', id);
    return pl;
  }

  async create(companyId: number, input: CreatePriceListInput): Promise<unknown> {
    const priceListNumber = input.priceListNumber?.trim() || await generatePriceListNumber(companyId);

    const headerData: Prisma.PriceListHeaderUncheckedCreateInput = {
      companyId, priceListNumber, priceListDate: input.priceListDate,
      validDate: input.validDate, description: input.description,
      docCurrencyCode: input.docCurrencyCode, isTaxIncluded: input.isTaxIncluded,
      priceGroupCode: input.priceGroupCode, priceListTypeCode: input.priceListTypeCode,
    };

    const linesData: Prisma.PriceListLineCreateManyInput[] = input.lines.map((line, i) => ({
      priceListHeaderId: '',
      sortOrder: i + 1,
      itemId: line.itemId, colorCode: line.colorCode,
      itemDim1Code: line.itemDim1Code, itemDim2Code: line.itemDim2Code,
      itemDim3Code: line.itemDim3Code, unitCode: line.unitCode,
      price: line.price, docCurrencyCode: line.docCurrencyCode,
      validDate: line.validDate,
    }));

    return priceListsRepository.create(headerData, linesData);
  }

  async update(id: string, companyId: number, input: UpdatePriceListInput): Promise<unknown> {
    await this.getById(id, companyId);
    return priceListsRepository.update(id, input);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await this.getById(id, companyId);
    await priceListsRepository.softDelete(id);
  }

  async confirm(id: string, companyId: number): Promise<unknown> {
    const pl = await this.getById(id, companyId) as { isConfirmed: boolean };
    if (pl.isConfirmed) throw new ValidationError('Price list is already confirmed');
    return priceListsRepository.confirm(id);
  }
}

export const priceListsService = new PriceListsService();
