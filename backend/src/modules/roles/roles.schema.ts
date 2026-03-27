// ============================================================================
// Nebim V3 ERP - Roles Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

const permissionSchema = z.object({
  module: z.string().max(50).trim(),
  action: z.string().max(20).trim(),
  isAllowed: z.boolean().default(true),
});

export type PermissionInput = z.infer<typeof permissionSchema>;

export const createRoleSchema = z.object({
  roleCode: z.string().max(50).trim(),
  roleName: z.string().max(100).trim(),
  description: z.string().max(2000).trim().optional(),
  isSystem: z.boolean().default(false),
  permissions: z.array(permissionSchema).optional(),
});

export type CreateRoleInput = z.infer<typeof createRoleSchema>;

export const updateRoleSchema = z.object({
  roleName: z.string().max(100).trim().optional(),
  description: z.string().max(2000).trim().optional(),
  permissions: z.array(permissionSchema).optional(),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;

export const listRolesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['id', 'roleCode', 'roleName', 'createdAt']).default('roleCode'),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
  search: z.string().max(255).trim().optional(),
});

export type ListRolesInput = z.infer<typeof listRolesSchema>;

export const roleIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid role ID'),
});

export type RoleIdParam = z.infer<typeof roleIdParamSchema>;
