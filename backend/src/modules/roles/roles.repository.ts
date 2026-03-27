// ============================================================================
// Nebim V3 ERP - Roles Module: Repository
// ============================================================================

import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database';
import { PaginationParams } from '../../shared/types';
import { toSkipTake } from '../../shared/utils/pagination';

export class RolesRepository {
  async findAll(pagination: PaginationParams, search?: string): Promise<{ data: unknown[]; total: number }> {
    const where: Prisma.RoleWhereInput = {};
    if (search) {
      where.OR = [
        { roleCode: { contains: search, mode: 'insensitive' } },
        { roleName: { contains: search, mode: 'insensitive' } },
      ];
    }
    const { skip, take, orderBy } = toSkipTake(pagination);
    const [data, total] = await prisma.$transaction([
      prisma.role.findMany({
        where, skip, take, orderBy,
        include: { _count: { select: { permissions: true, users: true } } },
      }),
      prisma.role.count({ where }),
    ]);
    return { data, total };
  }

  async findById(id: number): Promise<unknown | null> {
    return prisma.role.findFirst({
      where: { id },
      include: {
        permissions: true,
        _count: { select: { users: true } },
      },
    });
  }

  async findByCode(roleCode: string): Promise<unknown | null> {
    return prisma.role.findFirst({
      where: { roleCode },
      select: { id: true, roleCode: true },
    });
  }

  async create(
    roleData: Prisma.RoleCreateInput,
    permissions: Array<{ module: string; action: string; isAllowed: boolean }>,
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      const role = await tx.role.create({ data: roleData, select: { id: true } });

      if (permissions.length > 0) {
        await tx.rolePermission.createMany({
          data: permissions.map((p) => ({
            roleId: role.id,
            module: p.module,
            action: p.action,
            isAllowed: p.isAllowed,
          })),
        });
      }

      return tx.role.findFirst({
        where: { id: role.id },
        include: { permissions: true },
      });
    });
  }

  async update(
    id: number,
    roleData: Prisma.RoleUpdateInput,
    permissions?: Array<{ module: string; action: string; isAllowed: boolean }>,
  ): Promise<unknown> {
    return prisma.$transaction(async (tx) => {
      await tx.role.update({ where: { id }, data: roleData });

      if (permissions !== undefined) {
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        if (permissions.length > 0) {
          await tx.rolePermission.createMany({
            data: permissions.map((p) => ({
              roleId: id,
              module: p.module,
              action: p.action,
              isAllowed: p.isAllowed,
            })),
          });
        }
      }

      return tx.role.findFirst({
        where: { id },
        include: { permissions: true },
      });
    });
  }

  async delete(id: number): Promise<void> {
    await prisma.$transaction(async (tx) => {
      await tx.rolePermission.deleteMany({ where: { roleId: id } });
      await tx.role.delete({ where: { id } });
    });
  }
}

export const rolesRepository = new RolesRepository();
