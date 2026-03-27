import { z } from 'zod';
export const createExchangeRateSchema = z.object({ currencyCode: z.string().max(5).trim(), baseCurrencyCode: z.string().max(5).trim().default('TRY'), rateDate: z.coerce.date(), buyingRate: z.coerce.number().min(0).optional(), sellingRate: z.coerce.number().min(0).optional(), effectiveRate: z.coerce.number().min(0).optional() });
export type CreateExchangeRateInput = z.infer<typeof createExchangeRateSchema>;
export const updateExchangeRateSchema = z.object({ buyingRate: z.coerce.number().min(0).optional(), sellingRate: z.coerce.number().min(0).optional(), effectiveRate: z.coerce.number().min(0).optional() });
export type UpdateExchangeRateInput = z.infer<typeof updateExchangeRateSchema>;
export const listExchangeRatesSchema = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(20), sortBy: z.enum(['id', 'rateDate', 'currencyCode']).default('rateDate'), sortOrder: z.enum(['asc', 'desc']).default('desc'), currencyCode: z.string().max(5).trim().optional(), dateFrom: z.coerce.date().optional(), dateTo: z.coerce.date().optional() });
export type ListExchangeRatesInput = z.infer<typeof listExchangeRatesSchema>;
export const exchangeRateIdParamSchema = z.object({ id: z.coerce.number().int().positive() });
export type ExchangeRateIdParam = z.infer<typeof exchangeRateIdParamSchema>;
