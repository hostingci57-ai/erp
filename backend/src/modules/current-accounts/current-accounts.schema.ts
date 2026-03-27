// ============================================================================
// Nebim V3 ERP - Current Accounts Module: Zod Schemas
// ============================================================================

import { z } from 'zod';

// ---------------------------------------------------------------------------
// Create Current Account
// ---------------------------------------------------------------------------

export const createCurrAccSchema = z.object({
  // Required fields
  currAccCode: z
    .string({ required_error: 'Account code is required' })
    .min(1, 'Account code is required')
    .max(30)
    .trim(),
  currAccTypeCode: z
    .coerce.number({ required_error: 'Account type is required' })
    .int()
    .min(1)
    .max(6),
  currAccName: z
    .string({ required_error: 'Account name is required' })
    .min(1, 'Account name is required')
    .max(255)
    .trim(),

  // Personal info
  titleCode: z.string().max(10).trim().optional(),
  firstName: z.string().max(100).trim().optional(),
  lastName: z.string().max(100).trim().optional(),
  customerTypeCode: z.coerce.number().int().min(0).optional(),
  isIndividual: z.boolean().default(false),
  identityNum: z.string().max(20).trim().optional(),

  // Tax info
  taxOfficeCode: z.string().max(20).trim().optional(),
  taxNumber: z.string().max(20).trim().optional(),

  // Store / hierarchy
  storeHierarchyId: z.coerce.number().int().positive().optional(),

  // Terms & dates
  agreementDate: z.coerce.date().optional(),
  paymentTerm: z.coerce.number().int().min(0).default(0),

  // Locale / currency
  dataLanguageCode: z.string().max(5).trim().optional(),
  currencyCode: z.string().max(5).trim().default('TRY'),

  // Financial
  creditLimit: z.coerce.number().min(0).default(0),

  // Office
  officeId: z.coerce.number().int().positive().optional(),

  // VIP / marketing
  isVip: z.boolean().default(false),
  isSendAdvertSms: z.boolean().default(false),
  isSendAdvertMail: z.boolean().default(false),

  // Exchange
  exchangeTypeCode: z.coerce.number().int().min(0).optional(),

  // Bank info
  bankCode: z.string().max(20).trim().optional(),
  bankBranchCode: z.string().max(20).trim().optional(),
  bankAccTypeCode: z.coerce.number().int().min(0).optional(),
  iban: z
    .string()
    .max(34)
    .trim()
    .regex(/^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/, 'Invalid IBAN format')
    .optional()
    .or(z.literal('')),
  swiftCode: z.string().max(11).trim().optional(),
  bankAccNo: z.string().max(30).trim().optional(),
  minBalance: z.coerce.number().min(0).optional(),

  // Grouping codes
  customerDiscountGrCode: z.string().max(20).trim().optional(),
  vendorTypeCode: z.coerce.number().int().min(0).optional(),
  retailSalePriceGroupCode: z.string().max(20).trim().optional(),
  wholesalePriceGroupCode: z.string().max(20).trim().optional(),

  // Account lifecycle dates
  accountOpeningDate: z.coerce.date().optional(),
  accountClosingDate: z.coerce.date().optional(),

  // Additional group codes
  promotionGroupCode: z.string().max(20).trim().optional(),
  salesChannelCode: z.string().max(20).trim().optional(),
  costCenterCode: z.string().max(20).trim().optional(),
  glTypeCode: z.string().max(20).trim().optional(),

  // E-document
  isSubjectToEinvoice: z.boolean().default(false),
  mersisNum: z.string().max(20).trim().optional(),
  isSubjectToEshipment: z.boolean().default(false),
  einvoiceStartDate: z.coerce.date().optional(),
  eshipmentStartDate: z.coerce.date().optional(),

  // Status
  isBlocked: z.boolean().default(false),
});

export type CreateCurrAccInput = z.infer<typeof createCurrAccSchema>;

// ---------------------------------------------------------------------------
// Update Current Account
// ---------------------------------------------------------------------------

export const updateCurrAccSchema = createCurrAccSchema
  .partial()
  .omit({ currAccCode: true, currAccTypeCode: true });

export type UpdateCurrAccInput = z.infer<typeof updateCurrAccSchema>;

// ---------------------------------------------------------------------------
// List Current Accounts (Query)
// ---------------------------------------------------------------------------

export const listCurrAccSchema = z.object({
  // Pagination
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z
    .enum(['id', 'currAccCode', 'currAccName', 'createdAt', 'updatedAt'])
    .default('id'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),

  // Filters
  search: z.string().max(255).trim().optional(),
  currAccTypeCode: z.coerce.number().int().min(1).max(6).optional(),
  customerTypeCode: z.coerce.number().int().optional(),
  isIndividual: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  isVip: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  isBlocked: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  isSubjectToEinvoice: z
    .string()
    .transform((v) => v === 'true')
    .optional(),
  currencyCode: z.string().max(5).trim().optional(),
  officeId: z.coerce.number().int().positive().optional(),
});

export type ListCurrAccInput = z.infer<typeof listCurrAccSchema>;

// ---------------------------------------------------------------------------
// Statement Query
// ---------------------------------------------------------------------------

export const statementQuerySchema = z.object({
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export type StatementQueryInput = z.infer<typeof statementQuerySchema>;

// ---------------------------------------------------------------------------
// ID Param
// ---------------------------------------------------------------------------

export const currAccIdParamSchema = z.object({
  id: z.coerce.number().int().positive('Invalid current account ID'),
});

export type CurrAccIdParam = z.infer<typeof currAccIdParamSchema>;
