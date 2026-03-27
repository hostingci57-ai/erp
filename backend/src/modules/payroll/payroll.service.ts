// ============================================================================
// Nebim V3 ERP - Payroll Module: Service Layer
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { payrollRepository, PayrollFilters } from './payroll.repository';
import { CreatePayrollInput, UpdatePayrollInput, ListPayrollsInput } from './payroll.schema';

export class PayrollService {
  async getAll(companyId: number, query: ListPayrollsInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const filters: PayrollFilters = { companyId, validYear: query.validYear, validMonth: query.validMonth, isCompleted: query.isCompleted };
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await payrollRepository.findAll(filters, pagination);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: string, companyId: number): Promise<unknown> {
    const payroll = await payrollRepository.findById(id, companyId);
    if (!payroll) throw new NotFoundError('Payroll', id);
    return payroll;
  }

  async create(companyId: number, input: CreatePayrollInput): Promise<unknown> {
    const headerData: Prisma.PayrollHeaderUncheckedCreateInput = {
      companyId,
      workplaceId: input.workplaceId,
      validYear: input.validYear,
      validMonth: input.validMonth,
      payrollTypeCode: input.payrollTypeCode,
      docCurrencyCode: input.docCurrencyCode,
      exchangeRate: input.exchangeRate,
      description: input.description,
    };

    const linesData: Prisma.PayrollLineCreateManyInput[] = input.lines.map((line, i) => ({
      payrollHeaderId: '',
      sortOrder: i + 1,
      employeeId: line.employeeId,
      jobDepartmentCode: line.jobDepartmentCode,
      premiumDay: line.premiumDay,
      missingWorkDay: line.missingWorkDay,
      missingWorkReasonCode: line.missingWorkReasonCode,
      netAmount: line.netAmount,
      roundingDiff: line.roundingDiff,
    }));

    return payrollRepository.create(headerData, linesData);
  }

  async update(id: string, companyId: number, input: UpdatePayrollInput): Promise<unknown> {
    const payroll = await this.getById(id, companyId) as { isLocked: boolean };
    if (payroll.isLocked) throw new ValidationError('Payroll is locked and cannot be updated');

    const data: Prisma.PayrollHeaderUpdateManyMutationInput = {};
    if (input.payrollTypeCode !== undefined) data.payrollTypeCode = input.payrollTypeCode;
    if (input.docCurrencyCode !== undefined) data.docCurrencyCode = input.docCurrencyCode;
    if (input.exchangeRate !== undefined) data.exchangeRate = input.exchangeRate;
    if (input.description !== undefined) data.description = input.description;

    return payrollRepository.update(id, companyId, data);
  }

  async delete(id: string, companyId: number): Promise<void> {
    const payroll = await this.getById(id, companyId) as { isLocked: boolean };
    if (payroll.isLocked) throw new ValidationError('Payroll is locked and cannot be deleted');
    await payrollRepository.delete(id, companyId);
  }

  async calculate(id: string, companyId: number): Promise<unknown> {
    const payroll = await this.getById(id, companyId) as { isCompleted: boolean };
    if (payroll.isCompleted) throw new ValidationError('Payroll is already finalized');
    // Calculation logic placeholder - returns current state
    return payroll;
  }

  async finalize(id: string, companyId: number): Promise<unknown> {
    const payroll = await this.getById(id, companyId) as { isCompleted: boolean };
    if (payroll.isCompleted) throw new ValidationError('Payroll is already finalized');
    return payrollRepository.finalize(id, companyId);
  }
}

export const payrollService = new PayrollService();
