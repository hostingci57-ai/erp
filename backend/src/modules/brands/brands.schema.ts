import { z } from 'zod';

export const createBrandSchema = z.object({ brandCode: z.string().max(20).trim(), productTypeCode: z.coerce.number().int(), brandName: z.string().max(100).trim(), isBlocked: z.boolean().default(false) });
export type CreateBrandInput = z.infer<typeof createBrandSchema>;
export const updateBrandSchema = z.object({ brandName: z.string().max(100).trim().optional(), isBlocked: z.boolean().optional() });
export type UpdateBrandInput = z.infer<typeof updateBrandSchema>;
export const listBrandsSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), sortBy: z.enum(['brandCode', 'brandName', 'createdAt']).default('brandCode'), sortOrder: z.enum(['asc', 'desc']).default('asc'), search: z.string().max(255).trim().optional() });
export type ListBrandsInput = z.infer<typeof listBrandsSchema>;
export const brandIdParamSchema = z.object({ brandCode: z.string().max(20).trim(), productTypeCode: z.coerce.number().int() });
export type BrandIdParam = z.infer<typeof brandIdParamSchema>;
