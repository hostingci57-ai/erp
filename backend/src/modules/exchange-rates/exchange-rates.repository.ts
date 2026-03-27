import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class ExchangeRatesRepository {
  async findAll(pagination: PaginationParams, currencyCode?: string, dateFrom?: Date, dateTo?: Date): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ExchangeRateWhereInput = {};
    if (currencyCode) where.currencyCode = currencyCode;
    if (dateFrom || dateTo) { where.rateDate = {}; if (dateFrom) (where.rateDate as Prisma.DateTimeFilter).gte = dateFrom; if (dateTo) (where.rateDate as Prisma.DateTimeFilter).lte = dateTo; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.exchangeRate.findMany({ where, skip, take, orderBy, include: { currency: { select: { currencyCode: true, currencyName: true, symbol: true } } } }), prisma.exchangeRate.count({ where })]);
    return { data, total };
  }
  async findById(id: number) { return prisma.exchangeRate.findFirst({ where: { id }, include: { currency: true } }); }
  async create(data: Prisma.ExchangeRateUncheckedCreateInput) { return prisma.exchangeRate.create({ data, include: { currency: true } }); }
  async update(id: number, data: Prisma.ExchangeRateUpdateInput) { return prisma.exchangeRate.update({ where: { id }, data, include: { currency: true } }); }
  async delete(id: number) { await prisma.exchangeRate.delete({ where: { id } }); }
}
export const exchangeRatesRepository = new ExchangeRatesRepository();
