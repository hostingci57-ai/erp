// ============================================================================
// Nebim V3 ERP - HR Module: Service Layer
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { hrRepository } from './hr.repository';
import {
  CreateWorkplaceInput, UpdateWorkplaceInput, ListWorkplacesInput,
  CreateJobPositionInput, UpdateJobPositionInput, ListJobPositionsInput,
  ListEmployeesInput,
} from './hr.schema';

export class HrService {
  // --- Workplaces ---

  async getAllWorkplaces(companyId: number, query: ListWorkplacesInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await hrRepository.findAllWorkplaces(companyId, pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getWorkplaceById(id: number, companyId: number): Promise<unknown> {
    const wp = await hrRepository.findWorkplaceById(id, companyId);
    if (!wp) throw new NotFoundError('Workplace', id);
    return wp;
  }

  async createWorkplace(companyId: number, input: CreateWorkplaceInput): Promise<unknown> {
    return hrRepository.createWorkplace({ companyId, ...input });
  }

  async updateWorkplace(id: number, companyId: number, input: UpdateWorkplaceInput): Promise<unknown> {
    await this.getWorkplaceById(id, companyId);
    return hrRepository.updateWorkplace(id, companyId, input);
  }

  async deleteWorkplace(id: number, companyId: number): Promise<void> {
    await this.getWorkplaceById(id, companyId);
    await hrRepository.deleteWorkplace(id, companyId);
  }

  // --- Job Positions ---

  async getAllJobPositions(companyId: number, query: ListJobPositionsInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await hrRepository.findAllJobPositions(companyId, pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getJobPositionById(id: number, companyId: number): Promise<unknown> {
    const jp = await hrRepository.findJobPositionById(id, companyId);
    if (!jp) throw new NotFoundError('Job Position', id);
    return jp;
  }

  async createJobPosition(companyId: number, input: CreateJobPositionInput): Promise<unknown> {
    return hrRepository.createJobPosition({ companyId, ...input });
  }

  async updateJobPosition(id: number, companyId: number, input: UpdateJobPositionInput): Promise<unknown> {
    await this.getJobPositionById(id, companyId);
    return hrRepository.updateJobPosition(id, companyId, input);
  }

  async deleteJobPosition(id: number, companyId: number): Promise<void> {
    await this.getJobPositionById(id, companyId);
    await hrRepository.deleteJobPosition(id, companyId);
  }

  // --- Employees ---

  async getAllEmployees(companyId: number, query: ListEmployeesInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await hrRepository.findAllEmployees(companyId, pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }
}

export const hrService = new HrService();
