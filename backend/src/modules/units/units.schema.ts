import { z } from 'zod';
export const createUnitSchema = z.object({ unitCode: z.string().max(10).trim(), unitName: z.string().max(100).trim(), internationalCode: z.string().max(10).trim().optional(), roundDigit: z.coerce.number().int().min(0).max(6).default(2), maskFormat: z.string().max(50).trim().optional(), isBlocked: z.boolean().default(false) });
export type CreateUnitInput = z.infer<typeof createUnitSchema>;
export const updateUnitSchema = z.object({ unitName: z.string().max(100).trim().optional(), internationalCode: z.string().max(10).trim().optional().nullable(), roundDigit: z.coerce.number().int().min(0).max(6).optional(), maskFormat: z.string().max(50).trim().optional().nullable(), isBlocked: z.boolean().optional() });
export type UpdateUnitInput = z.infer<typeof updateUnitSchema>;
export const listUnitsSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), sortBy: z.enum(['unitCode', 'unitName']).default('unitCode'), sortOrder: z.enum(['asc', 'desc']).default('asc'), search: z.string().max(255).trim().optional() });
export type ListUnitsInput = z.infer<typeof listUnitsSchema>;
export const unitCodeParamSchema = z.object({ code: z.string().max(10).trim() });
export type UnitCodeParam = z.infer<typeof unitCodeParamSchema>;
