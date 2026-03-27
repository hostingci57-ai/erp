// ============================================================================
// Nebim V3 ERP - JWT Auth Configuration
// ============================================================================

import { env } from './env';

export const authConfig = {
  jwt: {
    secret: env.JWT_SECRET,
    expiresIn: env.JWT_EXPIRES_IN,           // default: '15m'
  },
  refresh: {
    secret: env.JWT_REFRESH_SECRET,
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,   // default: '7d'
  },
  bcrypt: {
    saltRounds: 12,
  },
  cookie: {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict' as const,
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days (refresh token lifetime)
  },
} as const;
