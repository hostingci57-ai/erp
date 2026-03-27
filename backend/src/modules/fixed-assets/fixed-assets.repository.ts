import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class FixedAssetsRepository {
  async findAll(companyId: number, pagination: PaginationParams, search?: string, status?: number): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.FixedAssetWhereInput = { companyId };
    if (search) { where.OR = [{ assetCode: { contains: search, mode: 'insensitive' } }, { assetName: { contains: search, mode: 'insensitive' } }]; }
    if (status !== undefined) where.status = status;
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.fixedAsset.findMany({ where, skip, take, orderBy }), prisma.fixedAsset.count({ where })]);
    return { data, total };
  }
  async findById(id: number, companyId: number) { return prisma.fixedAsset.findFirst({ where: { id, companyId } }); }
  async findByCode(code: string) { return prisma.fixedAsset.findFirst({ where: { assetCode: code }, select: { id: true } }); }
  async create(data: Prisma.FixedAssetUncheckedCreateInput) { return prisma.fixedAsset.create({ data }); }
  async update(id: number, companyId: number, data: Prisma.FixedAssetUpdateInput) { await prisma.fixedAsset.updateMany({ where: { id, companyId }, data }); return this.findById(id, companyId); }
  async softDelete(id: number, companyId: number) { await prisma.fixedAsset.updateMany({ where: { id, companyId }, data: { deletedAt: new Date() } }); }
}
export const fixedAssetsRepository = new FixedAssetsRepository();
