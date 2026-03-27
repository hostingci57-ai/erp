import { Prisma } from '@prisma/client';
import { NotFoundError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { requisitionsRepository } from './requisitions.repository';
import { CreateRequisitionInput, UpdateRequisitionInput, ListRequisitionsInput } from './requisitions.schema';
export class RequisitionsService {
  async getAll(companyId: number, q: ListRequisitionsInput) { const p: PaginationParams = { page: q.page, limit: q.limit, sortBy: q.sortBy, sortOrder: q.sortOrder }; const { data, total } = await requisitionsRepository.findAll(companyId, p, q.search); return { data, total, page: q.page, limit: q.limit }; }
  async getById(id: string, companyId: number) { const r = await requisitionsRepository.findById(id, companyId); if (!r) throw new NotFoundError('Requisition', id); return r; }
  async create(companyId: number, input: CreateRequisitionInput) {
    const header: Prisma.PurchaseRequisitionHeaderUncheckedCreateInput = { companyId, requisitionNumber: input.requisitionNumber, requisitionDate: input.requisitionDate, requesterEmployeeId: input.requesterEmployeeId, requesterName: input.requesterName, description: input.description, deliveryWarehouseId: input.deliveryWarehouseId, currAccId: input.currAccId };
    const lines: Prisma.PurchaseRequisitionLineCreateManyInput[] = input.lines.map((l, i) => ({ headerId: '', sortOrder: i + 1, requisitionCode: l.requisitionCode, itemId: l.itemId, colorCode: l.colorCode, itemDim1Code: l.itemDim1Code, needByDate: l.needByDate, qty: l.qty, unitCode: l.unitCode, currencyCode: l.currencyCode, price: l.price, costCenterCode: l.costCenterCode }));
    return requisitionsRepository.create(header, lines);
  }
  async update(id: string, companyId: number, input: UpdateRequisitionInput) { await this.getById(id, companyId); return requisitionsRepository.update(id, input); }
  async delete(id: string, companyId: number) { await this.getById(id, companyId); await requisitionsRepository.softDelete(id); }
}
export const requisitionsService = new RequisitionsService();
