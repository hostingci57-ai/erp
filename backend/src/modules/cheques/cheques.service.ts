// ============================================================================
// Nebim V3 ERP - Cheques Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { chequesRepository, ChequeFilters, ChequeHeaderFilters } from './cheques.repository';
import {
  CreateChequeInput,
  UpdateChequeInput,
  ListChequesInput,
  CreateChequeHeaderInput,
  UpdateChequeHeaderInput,
  ListChequeHeadersInput,
} from './cheques.schema';

// ---------------------------------------------------------------------------
// Auto number generator
// ---------------------------------------------------------------------------

async function generateChequeTransNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `CHQ-${year}-`;

  const last = await prisma.chequeHeader.findFirst({
    where: { companyId, chequeTransNumber: { startsWith: prefix } },
    orderBy: { chequeTransNumber: 'desc' },
    select: { chequeTransNumber: true },
  });

  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.chequeTransNumber?.replace(prefix, '') ?? '0', 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class ChequesService {
  // --- Cheque Master CRUD ---

  async getAllCheques(
    companyId: number,
    query: ListChequesInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: ChequeFilters = {
      companyId,
      search: query.search,
      chequeTypeCode: query.chequeTypeCode,
      currAccId: query.currAccId,
      isClosed: query.isClosed,
      isEndorsed: query.isEndorsed,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await chequesRepository.findAllCheques(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getChequeById(id: number): Promise<unknown> {
    const cheque = await chequesRepository.findChequeById(id);
    if (!cheque) throw new NotFoundError('Cheque', id);
    return cheque;
  }

  async createCheque(companyId: number, input: CreateChequeInput): Promise<unknown> {
    const data: Prisma.ChequeUncheckedCreateInput = {
      companyId,
      chequeCode: input.chequeCode,
      chequeTypeCode: input.chequeTypeCode,
      bankCode: input.bankCode,
      bankBranchCode: input.bankBranchCode,
      currencyCode: input.currencyCode,
      amount: input.amount,
      organizedDate: input.organizedDate,
      dueDate: input.dueDate,
      isEndorsed: input.isEndorsed,
      drawer: input.drawer,
      taxNumber: input.taxNumber,
      currAccId: input.currAccId,
      iban: input.iban,
      isClosed: input.isClosed,
      closingDate: input.closingDate,
      isBlocked: input.isBlocked,
    };

    return chequesRepository.createCheque(data);
  }

  async updateCheque(id: number, input: UpdateChequeInput): Promise<unknown> {
    await this.getChequeById(id);

    const data: Prisma.ChequeUpdateInput = {};
    if (input.bankCode !== undefined) data.bankCode = input.bankCode;
    if (input.bankBranchCode !== undefined) data.bankBranchCode = input.bankBranchCode;
    if (input.currencyCode !== undefined) data.currencyCode = input.currencyCode;
    if (input.amount !== undefined) data.amount = input.amount;
    if (input.organizedDate !== undefined) data.organizedDate = input.organizedDate;
    if (input.dueDate !== undefined) data.dueDate = input.dueDate;
    if (input.isEndorsed !== undefined) data.isEndorsed = input.isEndorsed;
    if (input.drawer !== undefined) data.drawer = input.drawer;
    if (input.taxNumber !== undefined) data.taxNumber = input.taxNumber;
    if (input.iban !== undefined) data.iban = input.iban;
    if (input.isClosed !== undefined) data.isClosed = input.isClosed;
    if (input.closingDate !== undefined) data.closingDate = input.closingDate;
    if (input.isBlocked !== undefined) data.isBlocked = input.isBlocked;

    return chequesRepository.updateCheque(id, data);
  }

  async deleteCheque(id: number): Promise<void> {
    await this.getChequeById(id);
    await chequesRepository.softDeleteCheque(id);
  }

  // --- Cheque Transaction (Header) CRUD ---

  async getAllHeaders(
    companyId: number,
    query: ListChequeHeadersInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: ChequeHeaderFilters = {
      companyId,
      search: query.search,
      chequeTransTypeCode: query.chequeTransTypeCode,
      currAccId: query.currAccId,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await chequesRepository.findAllHeaders(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getHeaderById(id: string, companyId: number): Promise<unknown> {
    const header = await chequesRepository.findHeaderById(id, companyId);
    if (!header) throw new NotFoundError('Cheque Transaction', id);
    return header;
  }

  async createHeader(companyId: number, input: CreateChequeHeaderInput): Promise<unknown> {
    const chequeTransNumber = input.chequeTransNumber?.trim() || await generateChequeTransNumber(companyId);

    const data: Prisma.ChequeHeaderUncheckedCreateInput = {
      companyId,
      chequeTransTypeCode: input.chequeTransTypeCode,
      chequeTransNumber,
      documentDate: input.documentDate,
      currAccId: input.currAccId,
      description: input.description,
      glTypeCode: input.glTypeCode,
      docCurrencyCode: input.docCurrencyCode,
      isPostingJournal: input.isPostingJournal,
    };

    return chequesRepository.createHeader(data);
  }

  async updateHeader(id: string, companyId: number, input: UpdateChequeHeaderInput): Promise<unknown> {
    await this.getHeaderById(id, companyId);

    const data: Prisma.ChequeHeaderUpdateInput = {};
    if (input.documentDate !== undefined) data.documentDate = input.documentDate;
    if (input.description !== undefined) data.description = input.description;
    if (input.glTypeCode !== undefined) data.glTypeCode = input.glTypeCode;
    if (input.docCurrencyCode !== undefined) data.docCurrencyCode = input.docCurrencyCode;
    if (input.isPostingJournal !== undefined) data.isPostingJournal = input.isPostingJournal;

    return chequesRepository.updateHeader(id, data);
  }

  async deleteHeader(id: string, companyId: number): Promise<void> {
    await this.getHeaderById(id, companyId);
    await chequesRepository.softDeleteHeader(id);
  }
}

export const chequesService = new ChequesService();
