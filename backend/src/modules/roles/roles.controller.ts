// ============================================================================
// Nebim V3 ERP - Roles Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { rolesService } from './roles.service';
import { CreateRoleInput, UpdateRoleInput, ListRolesInput } from './roles.schema';

export async function listRoles(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const { data, total, page, limit } = await rolesService.getAll(req.query as unknown as ListRolesInput);
    sendPaginated(res, data, total, page, limit, 'Roles retrieved');
  } catch (error) { next(error); }
}

export async function getRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const role = await rolesService.getById(Number(req.params.id));
    sendSuccess(res, role, 'Role retrieved');
  } catch (error) { next(error); }
}

export async function createRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const role = await rolesService.create(req.body as CreateRoleInput);
    sendCreated(res, role, 'Role created');
  } catch (error) { next(error); }
}

export async function updateRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const role = await rolesService.update(Number(req.params.id), req.body as UpdateRoleInput);
    sendSuccess(res, role, 'Role updated');
  } catch (error) { next(error); }
}

export async function deleteRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    await rolesService.delete(Number(req.params.id));
    sendNoContent(res);
  } catch (error) { next(error); }
}
