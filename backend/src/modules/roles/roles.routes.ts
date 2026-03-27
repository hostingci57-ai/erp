// ============================================================================
// Nebim V3 ERP - Roles Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import { createRoleSchema, updateRoleSchema, listRolesSchema, roleIdParamSchema } from './roles.schema';
import { listRoles, getRole, createRole, updateRole, deleteRole } from './roles.controller';

const router = Router();
router.use(authenticate, companyContext);

router.get('/', authorize(MODULES.SETTINGS, 'read'), validate(listRolesSchema, 'query'), listRoles);
router.get('/:id', authorize(MODULES.SETTINGS, 'read'), validate(roleIdParamSchema, 'params'), getRole);
router.post('/', authorize(MODULES.SETTINGS, 'create'), validate(createRoleSchema), createRole);
router.put('/:id', authorize(MODULES.SETTINGS, 'update'), validate(roleIdParamSchema, 'params'), validate(updateRoleSchema), updateRole);
router.delete('/:id', authorize(MODULES.SETTINGS, 'delete'), validate(roleIdParamSchema, 'params'), deleteRole);

export default router;
