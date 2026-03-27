// ============================================================================
// Nebim V3 ERP - GL Module: Service Layer (Business Logic)
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { glRepository, GlAccountFilters } from './gl.repository';
import {
  CreateGlAccountInput,
  UpdateGlAccountInput,
  ListGlAccountsInput,
  CreateCostCenterInput,
  UpdateCostCenterInput,
  ListCostCentersInput,
  CreateFiscalPeriodInput,
  UpdateFiscalPeriodInput,
  ListFiscalPeriodsInput,
  TrialBalanceInput,
} from './gl.schema';

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class GlService {
  // --- GL Accounts ---

  async getAllAccounts(
    companyId: number,
    query: ListGlAccountsInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: GlAccountFilters = {
      companyId,
      search: query.search,
      glAccMainCode: query.glAccMainCode,
      isBlocked: query.isBlocked,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await glRepository.findAllAccounts(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getAccountById(id: number, companyId: number): Promise<unknown> {
    const account = await glRepository.findAccountById(id, companyId);
    if (!account) throw new NotFoundError('GL Account', id);
    return account;
  }

  async createAccount(companyId: number, input: CreateGlAccountInput): Promise<unknown> {
    const existing = await glRepository.findAccountByCode(input.glAccCode, companyId);
    if (existing) throw new ConflictError(`GL Account with code '${input.glAccCode}' already exists`);

    const data: Prisma.GlAccountUncheckedCreateInput = {
      companyId,
      ...input,
    };

    return glRepository.createAccount(data);
  }

  async updateAccount(id: number, companyId: number, input: UpdateGlAccountInput): Promise<unknown> {
    await this.getAccountById(id, companyId);
    return glRepository.updateAccount(id, companyId, input);
  }

  async deleteAccount(id: number, companyId: number): Promise<void> {
    await this.getAccountById(id, companyId);
    await glRepository.softDeleteAccount(id, companyId);
  }

  // --- Cost Centers ---

  async getAllCostCenters(
    query: ListCostCentersInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await glRepository.findAllCostCenters(pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getCostCenterByCode(code: string): Promise<unknown> {
    const cc = await glRepository.findCostCenterByCode(code);
    if (!cc) throw new NotFoundError('Cost Center', code);
    return cc;
  }

  async createCostCenter(input: CreateCostCenterInput): Promise<unknown> {
    const existing = await glRepository.findCostCenterByCode(input.costCenterCode);
    if (existing) throw new ConflictError(`Cost Center with code '${input.costCenterCode}' already exists`);
    return glRepository.createCostCenter(input);
  }

  async updateCostCenter(code: string, input: UpdateCostCenterInput): Promise<unknown> {
    await this.getCostCenterByCode(code);
    return glRepository.updateCostCenter(code, input);
  }

  async deleteCostCenter(code: string): Promise<void> {
    await this.getCostCenterByCode(code);
    await glRepository.deleteCostCenter(code);
  }

  // --- Fiscal Periods ---

  async getAllFiscalPeriods(
    query: ListFiscalPeriodsInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await glRepository.findAllFiscalPeriods(pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getFiscalPeriodByCode(code: string): Promise<unknown> {
    const fp = await glRepository.findFiscalPeriodByCode(code);
    if (!fp) throw new NotFoundError('Fiscal Period', code);
    return fp;
  }

  async createFiscalPeriod(input: CreateFiscalPeriodInput): Promise<unknown> {
    const existing = await glRepository.findFiscalPeriodByCode(input.fiscalPeriodCode);
    if (existing) throw new ConflictError(`Fiscal Period with code '${input.fiscalPeriodCode}' already exists`);
    return glRepository.createFiscalPeriod(input);
  }

  async updateFiscalPeriod(code: string, input: UpdateFiscalPeriodInput): Promise<unknown> {
    await this.getFiscalPeriodByCode(code);
    return glRepository.updateFiscalPeriod(code, input);
  }

  async deleteFiscalPeriod(code: string): Promise<void> {
    await this.getFiscalPeriodByCode(code);
    await glRepository.deleteFiscalPeriod(code);
  }

  // --- Trial Balance ---

  async getTrialBalance(companyId: number, query: TrialBalanceInput): Promise<unknown[]> {
    return glRepository.getTrialBalance(companyId, query.dateFrom, query.dateTo, query.glAccMainCode);
  }
}

export const glService = new GlService();
