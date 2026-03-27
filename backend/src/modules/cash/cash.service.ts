// ============================================================================
// Nebim V3 ERP - Cash Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { cashRepository, CashFilters } from './cash.repository';
import { CreateCashInput, UpdateCashInput, ListCashInput } from './cash.schema';

// ---------------------------------------------------------------------------
// Auto number generator
// ---------------------------------------------------------------------------

async function generateCashTransNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `CSH-${year}-`;

  const last = await prisma.cashHeader.findFirst({
    where: { companyId, cashTransNumber: { startsWith: prefix } },
    orderBy: { cashTransNumber: 'desc' },
    select: { cashTransNumber: true },
  });

  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.cashTransNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class CashService {
  async getAll(
    companyId: number,
    query: ListCashInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: CashFilters = {
      companyId,
      search: query.search,
      cashTransTypeCode: query.cashTransTypeCode,
      cashCurrAccId: query.cashCurrAccId,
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

    const { data, total } = await cashRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const cash = await cashRepository.findById(id, companyId);
    if (!cash) throw new NotFoundError('Cash Transaction', id);
    return cash;
  }

  async create(
    companyId: number,
    input: CreateCashInput,
    userId?: number,
  ): Promise<unknown> {
    const cashTransNumber = input.cashTransNumber?.trim() || await generateCashTransNumber(companyId);

    const existing = await cashRepository.findByTransNumber(cashTransNumber, companyId);
    if (existing) {
      throw new ConflictError(`Cash transaction with number '${cashTransNumber}' already exists`);
    }

    const data: Prisma.CashHeaderCreateInput = {
      cashTransTypeCode: input.cashTransTypeCode,
      cashTransNumber,
      documentDate: input.documentDate,
      documentTime: input.documentTime,
      documentNumber: input.documentNumber,
      description: input.description,
      glTypeCode: input.glTypeCode,
      docCurrencyCode: input.docCurrencyCode,
      localCurrencyCode: input.localCurrencyCode,
      exchangeRate: input.exchangeRate,
      isPostingJournal: input.isPostingJournal,
      journalDate: input.journalDate,
      company: { connect: { id: companyId } },
      ...(input.cashCurrAccId && { cashCurrAcc: { connect: { id: input.cashCurrAccId } } }),
      ...(input.storeId && { store: { connect: { id: input.storeId } } }),
      ...(userId && { createdById: userId }),
    };

    return cashRepository.create(data);
  }

  async update(
    id: string,
    companyId: number,
    input: UpdateCashInput,
    userId?: number,
  ): Promise<unknown> {
    await this.getById(id, companyId);

    const data: Prisma.CashHeaderUpdateManyMutationInput = {};
    if (input.documentDate !== undefined) data.documentDate = input.documentDate;
    if (input.documentTime !== undefined) data.documentTime = input.documentTime;
    if (input.documentNumber !== undefined) data.documentNumber = input.documentNumber;
    if (input.description !== undefined) data.description = input.description;
    if (input.glTypeCode !== undefined) data.glTypeCode = input.glTypeCode;
    if (input.docCurrencyCode !== undefined) data.docCurrencyCode = input.docCurrencyCode;
    if (input.exchangeRate !== undefined) data.exchangeRate = input.exchangeRate;
    if (input.isPostingJournal !== undefined) data.isPostingJournal = input.isPostingJournal;
    if (input.journalDate !== undefined) data.journalDate = input.journalDate;

    return cashRepository.update(id, companyId, data);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await this.getById(id, companyId);
    await cashRepository.softDelete(id, companyId);
  }
}

export const cashService = new CashService();
