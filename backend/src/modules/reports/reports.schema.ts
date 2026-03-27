// ============================================================================
// Nebim V3 ERP - Reports Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// Dashboard
export const dashboardSchema = z.object({});
export type DashboardInput = z.infer<typeof dashboardSchema>;

// Sales Report
export const salesReportSchema = z.object({
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
  groupBy: z.enum(['date', 'product', 'customer']).default('date'),
  currAccId: z.coerce.number().int().positive().optional(),
  itemId: z.coerce.number().int().positive().optional(),
});

export type SalesReportInput = z.infer<typeof salesReportSchema>;

// Inventory Report
export const inventoryReportSchema = z.object({
  warehouseId: z.coerce.number().int().positive().optional(),
  itemId: z.coerce.number().int().positive().optional(),
  belowMinStock: z.string().transform((v) => v === 'true').optional(),
});

export type InventoryReportInput = z.infer<typeof inventoryReportSchema>;
