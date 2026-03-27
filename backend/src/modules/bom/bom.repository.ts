import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class BomRepository {
  // Templates
  async findAllTemplates(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.BomTemplateWhereInput = {};
    if (search) { where.OR = [{ bomTemplateCode: { contains: search, mode: 'insensitive' } }, { bomTemplateName: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.bomTemplate.findMany({ where, skip, take, orderBy, include: { _count: { select: { boms: true } } } }), prisma.bomTemplate.count({ where })]);
    return { data, total };
  }
  async findTemplateByCode(code: string) { return prisma.bomTemplate.findFirst({ where: { bomTemplateCode: code }, include: { boms: true } }); }
  async createTemplate(data: Prisma.BomTemplateCreateInput) { return prisma.bomTemplate.create({ data }); }
  async updateTemplate(code: string, data: Prisma.BomTemplateUpdateInput) { return prisma.bomTemplate.update({ where: { bomTemplateCode: code }, data }); }
  async deleteTemplate(code: string) { await prisma.bomTemplate.delete({ where: { bomTemplateCode: code } }); }

  // BOMs
  async findAllBoms(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.BomWhereInput = {};
    if (search) { where.OR = [{ bomCode: { contains: search, mode: 'insensitive' } }, { bomName: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.bom.findMany({ where, skip, take, orderBy, include: { bomTemplate: { select: { bomTemplateCode: true, bomTemplateName: true } }, item: { select: { id: true, itemCode: true, itemName: true } } } }), prisma.bom.count({ where })]);
    return { data, total };
  }
  async findBomByCode(code: string) { return prisma.bom.findFirst({ where: { bomCode: code }, include: { bomTemplate: true, item: { select: { id: true, itemCode: true, itemName: true } } } }); }
  async createBom(data: Prisma.BomUncheckedCreateInput) { return prisma.bom.create({ data, include: { bomTemplate: true, item: { select: { id: true, itemCode: true, itemName: true } } } }); }
  async updateBom(code: string, data: Prisma.BomUpdateInput) { return prisma.bom.update({ where: { bomCode: code }, data, include: { bomTemplate: true, item: { select: { id: true, itemCode: true, itemName: true } } } }); }
  async deleteBom(code: string) { await prisma.bom.delete({ where: { bomCode: code } }); }
}
export const bomRepository = new BomRepository();
