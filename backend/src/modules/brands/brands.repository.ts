import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class BrandsRepository {
  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.BrandWhereInput = {};
    if (search) { where.OR = [{ brandCode: { contains: search, mode: 'insensitive' } }, { brandName: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.brand.findMany({ where, skip, take, orderBy, include: { productType: { select: { productTypeCode: true, productTypeName: true } } } }), prisma.brand.count({ where })]);
    return { data, total };
  }
  async findByCode(brandCode: string, productTypeCode: number) { return prisma.brand.findFirst({ where: { brandCode, productTypeCode } }); }
  async create(data: Prisma.BrandUncheckedCreateInput) { return prisma.brand.create({ data }); }
  async update(brandCode: string, productTypeCode: number, data: Prisma.BrandUpdateInput) { return prisma.brand.update({ where: { brandCode_productTypeCode: { brandCode, productTypeCode } }, data }); }
  async delete(brandCode: string, productTypeCode: number) { await prisma.brand.delete({ where: { brandCode_productTypeCode: { brandCode, productTypeCode } } }); }
}
export const brandsRepository = new BrandsRepository();
