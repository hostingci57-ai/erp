// ============================================================================
// Nebim V3 ERP - HR Module: Controller
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendPaginated, sendNoContent } from '../../shared/utils/response';
import { ForbiddenError } from '../../shared/errors/AppError';
import { hrService } from './hr.service';
import {
  CreateWorkplaceInput, UpdateWorkplaceInput, ListWorkplacesInput,
  CreateJobPositionInput, UpdateJobPositionInput, ListJobPositionsInput,
  ListEmployeesInput,
} from './hr.schema';

// --- Workplaces ---

export async function listWorkplaces(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const { data, total, page, limit } = await hrService.getAllWorkplaces(req.companyId, req.query as unknown as ListWorkplacesInput);
    sendPaginated(res, data, total, page, limit, 'Workplaces retrieved');
  } catch (error) { next(error); }
}

export async function getWorkplace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const wp = await hrService.getWorkplaceById(Number(req.params.id), req.companyId);
    sendSuccess(res, wp, 'Workplace retrieved');
  } catch (error) { next(error); }
}

export async function createWorkplace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const wp = await hrService.createWorkplace(req.companyId, req.body as CreateWorkplaceInput);
    sendCreated(res, wp, 'Workplace created');
  } catch (error) { next(error); }
}

export async function updateWorkplace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const wp = await hrService.updateWorkplace(Number(req.params.id), req.companyId, req.body as UpdateWorkplaceInput);
    sendSuccess(res, wp, 'Workplace updated');
  } catch (error) { next(error); }
}

export async function deleteWorkplace(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await hrService.deleteWorkplace(Number(req.params.id), req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Job Positions ---

export async function listJobPositions(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const { data, total, page, limit } = await hrService.getAllJobPositions(req.companyId, req.query as unknown as ListJobPositionsInput);
    sendPaginated(res, data, total, page, limit, 'Job positions retrieved');
  } catch (error) { next(error); }
}

export async function getJobPosition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const jp = await hrService.getJobPositionById(Number(req.params.id), req.companyId);
    sendSuccess(res, jp, 'Job position retrieved');
  } catch (error) { next(error); }
}

export async function createJobPosition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const jp = await hrService.createJobPosition(req.companyId, req.body as CreateJobPositionInput);
    sendCreated(res, jp, 'Job position created');
  } catch (error) { next(error); }
}

export async function updateJobPosition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const jp = await hrService.updateJobPosition(Number(req.params.id), req.companyId, req.body as UpdateJobPositionInput);
    sendSuccess(res, jp, 'Job position updated');
  } catch (error) { next(error); }
}

export async function deleteJobPosition(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    await hrService.deleteJobPosition(Number(req.params.id), req.companyId);
    sendNoContent(res);
  } catch (error) { next(error); }
}

// --- Employees ---

export async function listEmployees(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.companyId) throw new ForbiddenError('Company context is required');
    const { data, total, page, limit } = await hrService.getAllEmployees(req.companyId, req.query as unknown as ListEmployeesInput);
    sendPaginated(res, data, total, page, limit, 'Employees retrieved');
  } catch (error) { next(error); }
}
