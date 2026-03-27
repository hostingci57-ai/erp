// ============================================================================
// Nebim V3 ERP - HR Module: Routes
// ============================================================================

import { Router } from 'express';
import { validate } from '../../middleware/validation.middleware';
import { authenticate, authorize } from '../../middleware/auth.middleware';
import { companyContext } from '../../middleware/company.middleware';
import { MODULES } from '../../shared/constants';
import {
  createWorkplaceSchema, updateWorkplaceSchema, listWorkplacesSchema, workplaceIdParamSchema,
  createJobPositionSchema, updateJobPositionSchema, listJobPositionsSchema, jobPositionIdParamSchema,
  listEmployeesSchema,
} from './hr.schema';
import {
  listWorkplaces, getWorkplace, createWorkplace, updateWorkplace, deleteWorkplace,
  listJobPositions, getJobPosition, createJobPosition, updateJobPosition, deleteJobPosition,
  listEmployees,
} from './hr.controller';

const router = Router();
router.use(authenticate, companyContext);

// Workplaces
router.get('/workplaces', authorize(MODULES.HR, 'read'), validate(listWorkplacesSchema, 'query'), listWorkplaces);
router.get('/workplaces/:id', authorize(MODULES.HR, 'read'), validate(workplaceIdParamSchema, 'params'), getWorkplace);
router.post('/workplaces', authorize(MODULES.HR, 'create'), validate(createWorkplaceSchema), createWorkplace);
router.put('/workplaces/:id', authorize(MODULES.HR, 'update'), validate(workplaceIdParamSchema, 'params'), validate(updateWorkplaceSchema), updateWorkplace);
router.delete('/workplaces/:id', authorize(MODULES.HR, 'delete'), validate(workplaceIdParamSchema, 'params'), deleteWorkplace);

// Job Positions
router.get('/job-positions', authorize(MODULES.HR, 'read'), validate(listJobPositionsSchema, 'query'), listJobPositions);
router.get('/job-positions/:id', authorize(MODULES.HR, 'read'), validate(jobPositionIdParamSchema, 'params'), getJobPosition);
router.post('/job-positions', authorize(MODULES.HR, 'create'), validate(createJobPositionSchema), createJobPosition);
router.put('/job-positions/:id', authorize(MODULES.HR, 'update'), validate(jobPositionIdParamSchema, 'params'), validate(updateJobPositionSchema), updateJobPosition);
router.delete('/job-positions/:id', authorize(MODULES.HR, 'delete'), validate(jobPositionIdParamSchema, 'params'), deleteJobPosition);

// Employees
router.get('/employees', authorize(MODULES.HR, 'read'), validate(listEmployeesSchema, 'query'), listEmployees);

export default router;
