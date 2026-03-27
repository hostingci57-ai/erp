// ============================================================================
// Nebim V3 ERP - Constants
// ============================================================================

// ---------------------------------------------------------------------------
// HTTP Status Codes
// ---------------------------------------------------------------------------

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  TOO_MANY_REQUESTS: 429,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ---------------------------------------------------------------------------
// Error Codes
// ---------------------------------------------------------------------------

export const ERROR_CODES = {
  // Auth
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_REFRESH_TOKEN_EXPIRED: 'AUTH_REFRESH_TOKEN_EXPIRED',
  AUTH_USER_INACTIVE: 'AUTH_USER_INACTIVE',
  AUTH_USER_BLOCKED: 'AUTH_USER_BLOCKED',
  AUTH_COMPANY_BLOCKED: 'AUTH_COMPANY_BLOCKED',

  // RBAC
  RBAC_INSUFFICIENT_PERMISSIONS: 'RBAC_INSUFFICIENT_PERMISSIONS',
  RBAC_ROLE_NOT_FOUND: 'RBAC_ROLE_NOT_FOUND',

  // Validation
  VALIDATION_FAILED: 'VALIDATION_FAILED',
  VALIDATION_DUPLICATE: 'VALIDATION_DUPLICATE',

  // Resources
  RESOURCE_NOT_FOUND: 'RESOURCE_NOT_FOUND',
  RESOURCE_BLOCKED: 'RESOURCE_BLOCKED',
  RESOURCE_CONFLICT: 'RESOURCE_CONFLICT',

  // Business Logic
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  ORDER_ALREADY_COMPLETED: 'ORDER_ALREADY_COMPLETED',
  INVOICE_ALREADY_POSTED: 'INVOICE_ALREADY_POSTED',
  PERIOD_CLOSED: 'PERIOD_CLOSED',

  // System
  INTERNAL_ERROR: 'INTERNAL_ERROR',
  SERVICE_UNAVAILABLE: 'SERVICE_UNAVAILABLE',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  DATABASE_ERROR: 'DATABASE_ERROR',
  REDIS_ERROR: 'REDIS_ERROR',
} as const;

// ---------------------------------------------------------------------------
// Default Limits
// ---------------------------------------------------------------------------

export const DEFAULTS = {
  PAGE: 1,
  PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  CURSOR_LIMIT: 50,
  MAX_CURSOR_LIMIT: 200,
  SEARCH_MIN_LENGTH: 2,
  EXPORT_MAX_ROWS: 10_000,
} as const;

// ---------------------------------------------------------------------------
// Rate Limiting
// ---------------------------------------------------------------------------

export const RATE_LIMIT = {
  WINDOW_MS: 15 * 60 * 1000, // 15 minutes
  MAX_REQUESTS: 100,
  AUTH_WINDOW_MS: 15 * 60 * 1000,
  AUTH_MAX_REQUESTS: 10,
} as const;

// ---------------------------------------------------------------------------
// Cache TTL (seconds)
// ---------------------------------------------------------------------------

export const CACHE_TTL = {
  USER_SESSION: 900,       // 15 min
  USER_PERMISSIONS: 300,   // 5 min
  ITEM_LIST: 60,           // 1 min
  PRICE_LIST: 120,         // 2 min
  EXCHANGE_RATE: 3600,     // 1 hour
  DASHBOARD: 30,           // 30 sec
} as const;

// ---------------------------------------------------------------------------
// Redis Key Prefixes
// ---------------------------------------------------------------------------

export const REDIS_KEYS = {
  SESSION: 'session:',
  PERMISSIONS: 'permissions:',
  RATE_LIMIT: 'rl:',
  CACHE: 'cache:',
  LOCK: 'lock:',
  SOCKET: 'socket:',
  REFRESH_TOKEN: 'refresh:',
} as const;

// ---------------------------------------------------------------------------
// Modules (for RBAC)
// ---------------------------------------------------------------------------

export const MODULES = {
  DASHBOARD: 'dashboard',
  ITEMS: 'items',
  CURRENT_ACCOUNTS: 'current_accounts',
  ORDERS: 'orders',
  INVOICES: 'invoices',
  SHIPMENTS: 'shipments',
  WAREHOUSE: 'warehouse',
  BANK: 'bank',
  CASH: 'cash',
  CHEQUE: 'cheque',
  ACCOUNTING: 'accounting',
  HR: 'hr',
  PAYROLL: 'payroll',
  POS: 'pos',
  FIXED_ASSETS: 'fixed_assets',
  REPORTS: 'reports',
  SETTINGS: 'settings',
  USERS: 'users',
  COMPANIES: 'companies',
} as const;
