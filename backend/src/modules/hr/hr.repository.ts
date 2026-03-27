// ============================================================================
// Nebim V3 ERP - HR Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class HrRepository {
  // --- Workplaces ---

  async findAllWorkplaces(companyId: number, pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.WorkplaceWhereInput = { companyId };
    if (search) {
      where.OR = [
        { workplaceCode: { contains: search, mode: 'insensitive' } },
        { workplaceName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.workplace.findMany({ where, skip, take, orderBy }),
      prisma.workplace.count({ where }),
    ]);
    return { data, total };
  }

  async findWorkplaceById(id: number, companyId: number): Promise<unknown | null> {
    return prisma.workplace.findFirst({ where: { id, companyId } });
  }

  async createWorkplace(data: Prisma.WorkplaceUncheckedCreateInput): Promise<unknown> {
    return prisma.workplace.create({ data });
  }

  async updateWorkplace(id: number, companyId: number, data: Prisma.WorkplaceUpdateInput): Promise<unknown> {
    await prisma.workplace.updateMany({ where: { id, companyId }, data });
    return this.findWorkplaceById(id, companyId);
  }

  async deleteWorkplace(id: number, companyId: number): Promise<void> {
    await prisma.workplace.deleteMany({ where: { id, companyId } });
  }

  // --- Job Positions ---

  async findAllJobPositions(companyId: number, pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.JobPositionWhereInput = { companyId };
    if (search) {
      where.OR = [
        { jobPositionCode: { contains: search, mode: 'insensitive' } },
        { jobPositionName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.jobPosition.findMany({ where, skip, take, orderBy }),
      prisma.jobPosition.count({ where }),
    ]);
    return { data, total };
  }

  async findJobPositionById(id: number, companyId: number): Promise<unknown | null> {
    return prisma.jobPosition.findFirst({ where: { id, companyId } });
  }

  async createJobPosition(data: Prisma.JobPositionUncheckedCreateInput): Promise<unknown> {
    return prisma.jobPosition.create({ data });
  }

  async updateJobPosition(id: number, companyId: number, data: Prisma.JobPositionUpdateInput): Promise<unknown> {
    await prisma.jobPosition.updateMany({ where: { id, companyId }, data });
    return this.findJobPositionById(id, companyId);
  }

  async deleteJobPosition(id: number, companyId: number): Promise<void> {
    await prisma.jobPosition.deleteMany({ where: { id, companyId } });
  }

  // --- Employees (currAccTypeCode = 8) ---

  async findAllEmployees(companyId: number, pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.CurrentAccountWhereInput = { companyId, currAccTypeCode: 8 };
    if (search) {
      where.OR = [
        { currAccCode: { contains: search, mode: 'insensitive' } },
        { currAccDescription: { contains: search, mode: 'insensitive' } },
      ];
    }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.currentAccount.findMany({
        where, skip, take, orderBy,
        select: {
          id: true, currAccCode: true, currAccDescription: true,
          taxNumber: true, identityNum: true, phone1: true, email: true,
          isBlocked: true, createdAt: true,
        },
      }),
      prisma.currentAccount.count({ where }),
    ]);
    return { data, total };
  }
}

export const hrRepository = new HrRepository();
