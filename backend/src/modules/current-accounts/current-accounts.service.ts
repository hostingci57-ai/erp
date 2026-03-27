// ============================================================================
// Nebim V3 ERP - Current Accounts Module: Service Layer (Business Logic)
// ============================================================================

import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import {
  currentAccountsRepository,
  CurrAccFilters,
  BalanceResult,
  StatementLine,
} from './current-accounts.repository';
import {
  CreateCurrAccInput,
  UpdateCurrAccInput,
  ListCurrAccInput,
  StatementQueryInput,
} from './current-accounts.schema';

// ---------------------------------------------------------------------------
// Account type labels (for error messages)
// ---------------------------------------------------------------------------

const ACC_TYPE_LABELS: Record<number, string> = {
  1: 'Customer',
  2: 'Vendor',
  3: 'Employee',
  4: 'Bank',
  5: 'Cash',
  6: 'Other',
};

// ---------------------------------------------------------------------------
// Service
// ---------------------------------------------------------------------------

export class CurrentAccountsService {
  // -----------------------------------------------------------------------
  // Get All (paginated + filtered)
  // -----------------------------------------------------------------------

  async getAll(
    companyId: number,
    query: ListCurrAccInput,
  ): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: CurrAccFilters = {
      companyId,
      search: query.search,
      currAccTypeCode: query.currAccTypeCode,
      customerTypeCode: query.customerTypeCode,
      isIndividual: query.isIndividual,
      isVip: query.isVip,
      isBlocked: query.isBlocked,
      isSubjectToEinvoice: query.isSubjectToEinvoice,
      currencyCode: query.currencyCode,
      officeId: query.officeId,
    };

    const pagination: PaginationParams = {
      page: query.page,
      limit: query.limit,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
    };

    const { data, total } = await currentAccountsRepository.findAll(filters, pagination);

    return { data, total, page: query.page, limit: query.limit };
  }

  // -----------------------------------------------------------------------
  // Get By ID
  // -----------------------------------------------------------------------

  async getById(id: number, companyId: number): Promise<unknown> {
    const account = await currentAccountsRepository.findById(id, companyId);

    if (!account) {
      throw new NotFoundError('Current Account', id);
    }

    return account;
  }

  // -----------------------------------------------------------------------
  // Create
  // -----------------------------------------------------------------------

  async create(
    companyId: number,
    input: CreateCurrAccInput,
    userId?: number,
  ): Promise<unknown> {
    // Check code + type uniqueness within company
    const existing = await currentAccountsRepository.findByCodeAndType(
      input.currAccCode,
      input.currAccTypeCode,
      companyId,
    );

    if (existing) {
      const typeLabel = ACC_TYPE_LABELS[input.currAccTypeCode] ?? 'Account';
      throw new ConflictError(
        `${typeLabel} with code '${input.currAccCode}' already exists in this company`,
      );
    }

    const data = {
      currAccCode: input.currAccCode,
      currAccTypeCode: input.currAccTypeCode,
      currAccName: input.currAccName,
      titleCode: input.titleCode,
      firstName: input.firstName,
      lastName: input.lastName,
      customerTypeCode: input.customerTypeCode,
      isIndividual: input.isIndividual,
      identityNum: input.identityNum,
      taxOfficeCode: input.taxOfficeCode,
      taxNumber: input.taxNumber,
      storeHierarchyId: input.storeHierarchyId,
      agreementDate: input.agreementDate,
      paymentTerm: input.paymentTerm,
      dataLanguageCode: input.dataLanguageCode,
      currencyCode: input.currencyCode,
      creditLimit: input.creditLimit,
      isVip: input.isVip,
      isSendAdvertSms: input.isSendAdvertSms,
      isSendAdvertMail: input.isSendAdvertMail,
      exchangeTypeCode: input.exchangeTypeCode,
      bankCode: input.bankCode,
      bankBranchCode: input.bankBranchCode,
      bankAccTypeCode: input.bankAccTypeCode,
      iban: input.iban || undefined,
      swiftCode: input.swiftCode,
      bankAccNo: input.bankAccNo,
      minBalance: input.minBalance,
      customerDiscountGrCode: input.customerDiscountGrCode,
      vendorTypeCode: input.vendorTypeCode,
      retailSalePriceGroupCode: input.retailSalePriceGroupCode,
      wholesalePriceGroupCode: input.wholesalePriceGroupCode,
      accountOpeningDate: input.accountOpeningDate,
      accountClosingDate: input.accountClosingDate,
      promotionGroupCode: input.promotionGroupCode,
      salesChannelCode: input.salesChannelCode,
      costCenterCode: input.costCenterCode,
      glTypeCode: input.glTypeCode,
      isSubjectToEinvoice: input.isSubjectToEinvoice,
      mersisNum: input.mersisNum,
      isSubjectToEshipment: input.isSubjectToEshipment,
      einvoiceStartDate: input.einvoiceStartDate,
      eshipmentStartDate: input.eshipmentStartDate,
      isBlocked: input.isBlocked,
      company: { connect: { id: companyId } },
      ...(input.officeId && { office: { connect: { id: input.officeId } } }),
      ...(userId && { createdById: userId }),
    };

    return currentAccountsRepository.create(data);
  }

  // -----------------------------------------------------------------------
  // Update
  // -----------------------------------------------------------------------

  async update(
    id: number,
    companyId: number,
    input: UpdateCurrAccInput,
    userId?: number,
  ): Promise<unknown> {
    const existing = await currentAccountsRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Current Account', id);
    }

    const data: Record<string, unknown> = { ...input };

    // Handle empty IBAN string
    if (data.iban === '') {
      data.iban = null;
    }

    if (userId) {
      data.updatedById = userId;
    }

    return currentAccountsRepository.update(id, companyId, data);
  }

  // -----------------------------------------------------------------------
  // Delete (Soft)
  // -----------------------------------------------------------------------

  async delete(id: number, companyId: number): Promise<void> {
    const existing = await currentAccountsRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Current Account', id);
    }

    await currentAccountsRepository.softDelete(id, companyId);
  }

  // -----------------------------------------------------------------------
  // Get Balance
  // -----------------------------------------------------------------------

  async getBalance(id: number, companyId: number): Promise<BalanceResult> {
    const balance = await currentAccountsRepository.getBalance(id, companyId);

    if (!balance) {
      throw new NotFoundError('Current Account', id);
    }

    return balance;
  }

  // -----------------------------------------------------------------------
  // Get Statement
  // -----------------------------------------------------------------------

  async getStatement(
    id: number,
    companyId: number,
    query: StatementQueryInput,
  ): Promise<{ data: StatementLine[]; total: number; page: number; limit: number }> {
    // Verify account exists
    const existing = await currentAccountsRepository.findById(id, companyId);
    if (!existing) {
      throw new NotFoundError('Current Account', id);
    }

    const { data, total } = await currentAccountsRepository.getStatement(id, companyId, {
      startDate: query.startDate,
      endDate: query.endDate,
      page: query.page,
      limit: query.limit,
    });

    return { data, total, page: query.page, limit: query.limit };
  }
}

export const currentAccountsService = new CurrentAccountsService();
