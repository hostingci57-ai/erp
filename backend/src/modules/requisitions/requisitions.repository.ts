import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class RequisitionsRepository {
  async findAll(companyId: number, pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.PurchaseRequisitionHeaderWhereInput = { companyId };
    if (search) { where.OR = [{ requisitionNumber: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.purchaseRequisitionHeader.findMany({ where, skip, take, orderBy, include: { _count: { select: { lines: true } } } }), prisma.purchaseRequisitionHeader.count({ where })]);
    return { data, total };
  }
  async findById(id: string, companyId?: number) { const where: Prisma.PurchaseRequisitionHeaderWhereInput = { id }; if (companyId !== undefined) where.companyId = companyId; return prisma.purchaseRequisitionHeader.findFirst({ where, include: { lines: { orderBy: { sortOrder: 'asc' }, include: { item: { select: { id: true, itemCode: true, itemName: true } } } } } }); }
  async create(header: Prisma.PurchaseRequisitionHeaderUncheckedCreateInput, lines: Prisma.PurchaseRequisitionLineCreateManyInput[]) {
    return prisma.$transaction(async (tx) => { const h = await tx.purchaseRequisitionHeader.create({ data: header, select: { id: true } }); if (lines.length > 0) { await tx.purchaseRequisitionLine.createMany({ data: lines.map(l => ({ ...l, headerId: h.id })) }); } return tx.purchaseRequisitionHeader.findFirst({ where: { id: h.id }, include: { lines: { orderBy: { sortOrder: 'asc' } } } }); });
  }
  async update(id: string, data: Prisma.PurchaseRequisitionHeaderUpdateInput) { return prisma.purchaseRequisitionHeader.update({ where: { id }, data }); }
  async softDelete(id: string) { await prisma.purchaseRequisitionHeader.update({ where: { id }, data: { deletedAt: new Date() } }); }
}
export const requisitionsRepository = new RequisitionsRepository();
