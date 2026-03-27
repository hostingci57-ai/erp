// ============================================================================
// Nebim V3 ERP - Dimensions Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class DimensionsRepository {
  // --- Dim1 ---
  async findAllDim1(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ItemDim1WhereInput = {};
    if (search) { where.OR = [{ itemDim1Code: { contains: search, mode: 'insensitive' } }, { itemDim1Name: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.itemDim1.findMany({ where, skip, take, orderBy }), prisma.itemDim1.count({ where })]);
    return { data, total };
  }
  async findDim1ByCode(code: string) { return prisma.itemDim1.findFirst({ where: { itemDim1Code: code } }); }
  async createDim1(data: Prisma.ItemDim1CreateInput) { return prisma.itemDim1.create({ data }); }
  async updateDim1(code: string, data: Prisma.ItemDim1UpdateInput) { return prisma.itemDim1.update({ where: { itemDim1Code: code }, data }); }
  async deleteDim1(code: string) { await prisma.itemDim1.delete({ where: { itemDim1Code: code } }); }

  // --- Dim2 ---
  async findAllDim2(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ItemDim2WhereInput = {};
    if (search) { where.OR = [{ itemDim2Code: { contains: search, mode: 'insensitive' } }, { itemDim2Name: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.itemDim2.findMany({ where, skip, take, orderBy }), prisma.itemDim2.count({ where })]);
    return { data, total };
  }
  async findDim2ByCode(code: string) { return prisma.itemDim2.findFirst({ where: { itemDim2Code: code } }); }
  async createDim2(data: Prisma.ItemDim2CreateInput) { return prisma.itemDim2.create({ data }); }
  async updateDim2(code: string, data: Prisma.ItemDim2UpdateInput) { return prisma.itemDim2.update({ where: { itemDim2Code: code }, data }); }
  async deleteDim2(code: string) { await prisma.itemDim2.delete({ where: { itemDim2Code: code } }); }

  // --- Dim3 ---
  async findAllDim3(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.ItemDim3WhereInput = {};
    if (search) { where.OR = [{ itemDim3Code: { contains: search, mode: 'insensitive' } }, { itemDim3Name: { contains: search, mode: 'insensitive' } }]; }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([prisma.itemDim3.findMany({ where, skip, take, orderBy }), prisma.itemDim3.count({ where })]);
    return { data, total };
  }
  async findDim3ByCode(code: string) { return prisma.itemDim3.findFirst({ where: { itemDim3Code: code } }); }
  async createDim3(data: Prisma.ItemDim3CreateInput) { return prisma.itemDim3.create({ data }); }
  async updateDim3(code: string, data: Prisma.ItemDim3UpdateInput) { return prisma.itemDim3.update({ where: { itemDim3Code: code }, data }); }
  async deleteDim3(code: string) { await prisma.itemDim3.delete({ where: { itemDim3Code: code } }); }
}

export const dimensionsRepository = new DimensionsRepository();
