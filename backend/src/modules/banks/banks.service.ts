// ============================================================================
// Nebim V3 ERP - Banks Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { prisma } from '../../config/database';
import { banksRepository, BankFilters } from './banks.repository';
import {
  CreateBankInput,
  UpdateBankInput,
  ListBanksInput,
  AddBankLineInput,
  UpdateBankLineInput,
} from './banks.schema';

// ---------------------------------------------------------------------------
// Auto number generator
// ---------------------------------------------------------------------------

async function generateBankTransNumber(companyId: number): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `BNK-${year}-`;

  const last = await prisma.bankHeader.findFirst({
    where: { companyId, bankTransNumber: { startsWith: prefix } },
    orderBy: { bankTransNumber: 'desc' },
    select: { bankTransNumber: true },
  });

  if (!last) return `${prefix}000001`;
  const lastSeq = parseInt(last.bankTransNumber.replace(prefix, ''), 10) || 0;
  return `${prefix}${String(lastSeq + 1).padStart(6, '0')}`;
}

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class BanksService {
  async getAll(
    companyId: number,
    query: ListBanksInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: BankFilters = {
      companyId,
      search: query.search,
      bankTransTypeCode: query.bankTransTypeCode,
      currAccId: query.currAccId,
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

    const { data, total } = await banksRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const bank = await banksRepository.findById(id, companyId);
    if (!bank) throw new NotFoundError('Bank Transaction', id);
    return bank;
  }

  async create(
    companyId: number,
    input: CreateBankInput,
    userId?: number,
  ): Promise<unknown> {
    const bankTransNumber = input.bankTransNumber?.trim() || await generateBankTransNumber(companyId);

    const existing = await banksRepository.findByTransNumber(bankTransNumber, companyId);
    if (existing) {
      throw new ConflictError(`Bank transaction with number '${bankTransNumber}' already exists`);
    }

    const headerData: Prisma.BankHeaderCreateInput = {
      bankTransTypeCode: input.bankTransTypeCode,
      bankTransNumber,
      documentDate: input.documentDate,
      documentTime: input.documentTime,
      documentNumber: input.documentNumber,
      refNumber: input.refNumber,
      description: input.description,
      glTypeCode: input.glTypeCode,
      docCurrencyCode: input.docCurrencyCode,
      localCurrencyCode: input.localCurrencyCode,
      exchangeRate: input.exchangeRate,
      isPostingJournal: input.isPostingJournal,
      journalDate: input.journalDate,
      company: { connect: { id: companyId } },
      ...(input.storeId && { store: { connect: { id: input.storeId } } }),
      ...(userId && { createdById: userId }),
    };

    const linesData: Prisma.BankLineCreateManyInput[] = input.lines.map((line, i) => ({
      bankHeaderId: '', // set in repository
      sortOrder: i + 1,
      bankCurrAccId: line.bankCurrAccId,
      currAccId: line.currAccId,
      dueDate: line.dueDate,
      lineDescription: line.lineDescription,
      docCurrencyCode: line.docCurrencyCode,
      amount: line.amount,
      taxRate: line.taxRate,
      isBankDebited: line.isBankDebited,
      glAccId: line.glAccId,
      bankOpTypeCode: line.bankOpTypeCode,
      costCenterCode: line.costCenterCode,
      documentTypeCode: line.documentTypeCode,
    }));

    return banksRepository.create(headerData, linesData);
  }

  async update(
    id: string,
    companyId: number,
    input: UpdateBankInput,
    userId?: number,
  ): Promise<unknown> {
    await this.getById(id, companyId);

    const data: Prisma.BankHeaderUpdateManyMutationInput = {};
    if (input.documentDate !== undefined) data.documentDate = input.documentDate;
    if (input.documentTime !== undefined) data.documentTime = input.documentTime;
    if (input.documentNumber !== undefined) data.documentNumber = input.documentNumber;
    if (input.refNumber !== undefined) data.refNumber = input.refNumber;
    if (input.description !== undefined) data.description = input.description;
    if (input.glTypeCode !== undefined) data.glTypeCode = input.glTypeCode;
    if (input.docCurrencyCode !== undefined) data.docCurrencyCode = input.docCurrencyCode;
    if (input.exchangeRate !== undefined) data.exchangeRate = input.exchangeRate;
    if (input.isPostingJournal !== undefined) data.isPostingJournal = input.isPostingJournal;
    if (input.journalDate !== undefined) data.journalDate = input.journalDate;

    return banksRepository.update(id, companyId, data);
  }

  async delete(id: string, companyId: number): Promise<void> {
    await this.getById(id, companyId);
    await banksRepository.softDelete(id, companyId);
  }

  async addLine(
    bankId: string,
    companyId: number,
    input: AddBankLineInput,
  ): Promise<unknown> {
    await this.getById(bankId, companyId);
    const sortOrder = await banksRepository.getNextSortOrder(bankId);

    const lineData: Prisma.BankLineCreateManyInput = {
      bankHeaderId: bankId,
      sortOrder,
      bankCurrAccId: input.bankCurrAccId,
      currAccId: input.currAccId,
      dueDate: input.dueDate,
      lineDescription: input.lineDescription,
      docCurrencyCode: input.docCurrencyCode,
      amount: input.amount,
      taxRate: input.taxRate,
      isBankDebited: input.isBankDebited,
      glAccId: input.glAccId,
      bankOpTypeCode: input.bankOpTypeCode,
      costCenterCode: input.costCenterCode,
      documentTypeCode: input.documentTypeCode,
    };

    return banksRepository.addLine(lineData);
  }

  async updateLine(
    bankId: string,
    lineId: string,
    companyId: number,
    input: UpdateBankLineInput,
  ): Promise<unknown> {
    await this.getById(bankId, companyId);

    const line = await banksRepository.findLineById(lineId);
    if (!line) throw new NotFoundError('Bank Line', lineId);

    const data: Prisma.BankLineUpdateManyMutationInput = {};
    if (input.bankCurrAccId !== undefined) data.bankCurrAccId = input.bankCurrAccId;
    if (input.currAccId !== undefined) data.currAccId = input.currAccId;
    if (input.dueDate !== undefined) data.dueDate = input.dueDate;
    if (input.lineDescription !== undefined) data.lineDescription = input.lineDescription;
    if (input.docCurrencyCode !== undefined) data.docCurrencyCode = input.docCurrencyCode;
    if (input.amount !== undefined) data.amount = input.amount;
    if (input.taxRate !== undefined) data.taxRate = input.taxRate;
    if (input.isBankDebited !== undefined) data.isBankDebited = input.isBankDebited;
    if (input.glAccId !== undefined) data.glAccId = input.glAccId;
    if (input.bankOpTypeCode !== undefined) data.bankOpTypeCode = input.bankOpTypeCode;
    if (input.costCenterCode !== undefined) data.costCenterCode = input.costCenterCode;

    return banksRepository.updateLine(lineId, data);
  }
}

export const banksService = new BanksService();
