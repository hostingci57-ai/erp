import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class UnitsRepository {
  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.UnitOfMeasureWhereInput = {};
    if (search) { where.OR = [{ unitCode: { contains: search, mode: 'insensitive' } }, { unitName: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.unitOfMeasure.findMany({ where, skip, take, orderBy }), prisma.unitOfMeasure.count({ where })]);
    return { data, total };
  }
  async findByCode(code: string) { return prisma.unitOfMeasure.findFirst({ where: { unitCode: code } }); }
  async create(data: Prisma.UnitOfMeasureCreateInput) { return prisma.unitOfMeasure.create({ data }); }
  async update(code: string, data: Prisma.UnitOfMeasureUpdateInput) { return prisma.unitOfMeasure.update({ where: { unitCode: code }, data }); }
  async delete(code: string) { await prisma.unitOfMeasure.delete({ where: { unitCode: code } }); }
}
export const unitsRepository = new UnitsRepository();
