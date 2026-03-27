import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class DiscountOffersRepository {
  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.DiscountOfferWhereInput = {};
    if (search) { where.OR = [{ discountOfferCode: { contains: search, mode: 'insensitive' } }, { discountOfferName: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.discountOffer.findMany({ where, skip, take, orderBy }), prisma.discountOffer.count({ where })]);
    return { data, total };
  }
  async findById(id: number) { return prisma.discountOffer.findFirst({ where: { id } }); }
  async findByCode(code: string) { return prisma.discountOffer.findFirst({ where: { discountOfferCode: code }, select: { id: true } }); }
  async create(data: Prisma.DiscountOfferCreateInput) { return prisma.discountOffer.create({ data }); }
  async update(id: number, data: Prisma.DiscountOfferUpdateInput) { return prisma.discountOffer.update({ where: { id }, data }); }
  async delete(id: number) { await prisma.discountOffer.delete({ where: { id } }); }
}
export const discountOffersRepository = new DiscountOffersRepository();
