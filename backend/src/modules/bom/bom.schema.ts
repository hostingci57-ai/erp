import { z } from 'zod';

// BOM Templates
export const createBomTemplateSchema = z.object({ bomTemplateCode: z.string().max(20).trim(), bomTemplateName: z.string().max(100).trim().optional(), bomEntityCode: z.string().max(20).trim().optional(), isBlocked: z.boolean().default(false) });
export type CreateBomTemplateInput = z.infer<typeof createBomTemplateSchema>;
export const updateBomTemplateSchema = z.object({ bomTemplateName: z.string().max(100).trim().optional(), bomEntityCode: z.string().max(20).trim().optional().nullable(), isBlocked: z.boolean().optional() });
export type UpdateBomTemplateInput = z.infer<typeof updateBomTemplateSchema>;
export const listBomTemplatesSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), sortBy: z.enum(['bomTemplateCode', 'bomTemplateName']).default('bomTemplateCode'), sortOrder: z.enum(['asc', 'desc']).default('asc'), search: z.string().max(255).trim().optional() });
export type ListBomTemplatesInput = z.infer<typeof listBomTemplatesSchema>;
export const bomTemplateCodeParamSchema = z.object({ code: z.string().max(20).trim() });
export type BomTemplateCodeParam = z.infer<typeof bomTemplateCodeParamSchema>;

// BOMs
export const createBomSchema = z.object({ bomCode: z.string().max(20).trim(), bomName: z.string().max(255).trim().optional(), bomTemplateCode: z.string().max(20).trim().optional(), itemId: z.coerce.number().int().positive().optional(), colorCode: z.string().max(20).trim().optional(), itemDim1Code: z.string().max(20).trim().optional(), isBlocked: z.boolean().default(false) });
export type CreateBomInput = z.infer<typeof createBomSchema>;
export const updateBomSchema = z.object({ bomName: z.string().max(255).trim().optional(), bomTemplateCode: z.string().max(20).trim().optional().nullable(), itemId: z.coerce.number().int().positive().optional().nullable(), colorCode: z.string().max(20).trim().optional().nullable(), itemDim1Code: z.string().max(20).trim().optional().nullable(), isBlocked: z.boolean().optional() });
export type UpdateBomInput = z.infer<typeof updateBomSchema>;
export const listBomsSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), sortBy: z.enum(['bomCode', 'bomName']).default('bomCode'), sortOrder: z.enum(['asc', 'desc']).default('asc'), search: z.string().max(255).trim().optional() });
export type ListBomsInput = z.infer<typeof listBomsSchema>;
export const bomCodeParamSchema = z.object({ code: z.string().max(20).trim() });
export type BomCodeParam = z.infer<typeof bomCodeParamSchema>;
