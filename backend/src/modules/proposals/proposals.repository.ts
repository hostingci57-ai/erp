import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';
export class ProposalsRepository {
  async findAll(companyId: number, pagination: PaginationParams, search?: string, currAccId?: number): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ProposalHeaderWhereInput = { companyId };
    if (search) { where.OR = [{ proposalNumber: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }]; }
    if (currAccId !== undefined) where.currAccId = currAccId;
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.proposalHeader.findMany({ where, skip, take, orderBy, include: { currentAccount: { select: { id: true, currAccCode: true, currAccDescription: true } }, _count: { select: { lines: true } } } }), prisma.proposalHeader.count({ where })]);
    return { data, total };
  }
  async findById(id: string, companyId?: number) { const where: Prisma.ProposalHeaderWhereInput = { id }; if (companyId !== undefined) where.companyId = companyId; return prisma.proposalHeader.findFirst({ where, include: { currentAccount: { select: { id: true, currAccCode: true, currAccDescription: true } }, lines: { orderBy: { sortOrder: 'asc' }, include: { item: { select: { id: true, itemCode: true, itemName: true } } } } } }); }
  async create(header: Prisma.ProposalHeaderUncheckedCreateInput, lines: Prisma.ProposalLineCreateManyInput[]) {
    return prisma.$transaction(async (tx) => { const h = await tx.proposalHeader.create({ data: header, select: { id: true } }); if (lines.length > 0) { await tx.proposalLine.createMany({ data: lines.map(l => ({ ...l, proposalHeaderId: h.id })) }); } return tx.proposalHeader.findFirst({ where: { id: h.id }, include: { lines: { orderBy: { sortOrder: 'asc' }, include: { item: { select: { id: true, itemCode: true, itemName: true } } } } } }); });
  }
  async update(id: string, data: Prisma.ProposalHeaderUpdateInput) { return prisma.proposalHeader.update({ where: { id }, data }); }
  async softDelete(id: string) { await prisma.proposalHeader.update({ where: { id }, data: { deletedAt: new Date() } }); }
}
export const proposalsRepository = new ProposalsRepository();
