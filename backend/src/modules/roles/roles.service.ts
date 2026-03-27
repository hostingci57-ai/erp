// ============================================================================
// Nebim V3 ERP - Roles Module: Service Layer
// ============================================================================

import { Prisma } from '@prisma/client';
import { NotFoundError, ConflictError, ValidationError } from '../../shared/errors/AppError';
import { PaginationParams } from '../../shared/types';
import { rolesRepository } from './roles.repository';
import { CreateRoleInput, UpdateRoleInput, ListRolesInput } from './roles.schema';

export class RolesService {
  async getAll(query: ListRolesInput): Promise<{ data: unknown[]; total: number; page: number; limit: number }> {
    const pagination: PaginationParams = { page: query.page, limit: query.limit, sortBy: query.sortBy, sortOrder: query.sortOrder };
    const { data, total } = await rolesRepository.findAll(pagination, query.search);
    return { data, total, page: query.page, limit: query.limit };
  }

  async getById(id: number): Promise<unknown> {
    const role = await rolesRepository.findById(id);
    if (!role) throw new NotFoundError('Role', id);
    return role;
  }

  async create(input: CreateRoleInput): Promise<unknown> {
    const existing = await rolesRepository.findByCode(input.roleCode);
    if (existing) throw new ConflictError(`Role with code '${input.roleCode}' already exists`);

    const roleData: Prisma.RoleCreateInput = {
      roleCode: input.roleCode,
      roleName: input.roleName,
      description: input.description,
      isSystem: input.isSystem,
    };

    return rolesRepository.create(roleData, input.permissions ?? []);
  }

  async update(id: number, input: UpdateRoleInput): Promise<unknown> {
    const role = await this.getById(id) as { isSystem: boolean };
    if (role.isSystem) throw new ValidationError('System roles cannot be modified');

    const roleData: Prisma.RoleUpdateInput = {};
    if (input.roleName !== undefined) roleData.roleName = input.roleName;
    if (input.description !== undefined) roleData.description = input.description;

    return rolesRepository.update(id, roleData, input.permissions);
  }

  async delete(id: number): Promise<void> {
    const role = await this.getById(id) as { isSystem: boolean };
    if (role.isSystem) throw new ValidationError('System roles cannot be deleted');
    await rolesRepository.delete(id);
  }
}

export const rolesService = new RolesService();
