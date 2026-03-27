import { Prisma } from '@prisma/client';
import { NotFoundError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { proposalsRepository } from './proposals.repository';
import { CreateProposalInput, UpdateProposalInput, ListProposalsInput } from './proposals.schema';
export class ProposalsService {
  async getAll(companyId: number, q: ListProposalsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await proposalsRepository.findAll(companyId, p, q.search, q.currAccId); return { data, total, page: q.page, limit: q.limit }; }
  async getById(id: string, companyId: number) { const p = await proposalsRepository.findById(id, companyId); if (!p) throw new NotFoundError('Proposal', id); return p; }
  async create(companyId: number, input: CreateProposalInput) {
    const header: Prisma.ProposalHeaderUncheckedCreateInput = { companyId, proposalNumber: input.proposalNumber, proposalDate: input.proposalDate, expiredDate: input.expiredDate, currAccId: input.currAccId, docCurrencyCode: input.docCurrencyCode, exchangeRate: input.exchangeRate, paymentTerm: input.paymentTerm, tdisRate1: input.tdisRate1, tdisRate2: input.tdisRate2, tdisRate3: input.tdisRate3, tdisRate4: input.tdisRate4, tdisRate5: input.tdisRate5, warehouseId: input.warehouseId, description: input.description };
    const lines: Prisma.ProposalLineCreateManyInput[] = input.lines.map((l, i) => ({ proposalHeaderId: '', sortOrder: i + 1, itemId: l.itemId, colorCode: l.colorCode, itemDim1Code: l.itemDim1Code, qty1: l.qty1, qty2: l.qty2, price: l.price, vatCode: l.vatCode, vatRate: l.vatRate, ldisRate1: l.ldisRate1, ldisRate2: l.ldisRate2, ldisRate3: l.ldisRate3, ldisRate4: l.ldisRate4, ldisRate5: l.ldisRate5, deliveryDate: l.deliveryDate }));
    return proposalsRepository.create(header, lines);
  }
  async update(id: string, companyId: number, input: UpdateProposalInput) { await this.getById(id, companyId); return proposalsRepository.update(id, input); }
  async delete(id: string, companyId: number) { await this.getById(id, companyId); await proposalsRepository.softDelete(id); }
}
export const proposalsService = new ProposalsService();
