// ============================================================================
// Nebim V3 ERP - Auth Module: Controller (Express Handlers)
// ============================================================================

import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../shared/types';
import { sendSuccess, sendCreated, sendNoContent } from '../../shared/utils/response';
import { AuthError } from '../../shared/errors/AppError';
import { authService } from './auth.service';
import {
  LoginInput,
  RegisterInput,
  RefreshInput,
  ChangePasswordInput,
} from './auth.schema';

// ---------------------------------------------------------------------------
// POST /auth/login
// ---------------------------------------------------------------------------

export async function login(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body as LoginInput;
    const result = await authService.login(input);

    sendSuccess(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /auth/register
// ---------------------------------------------------------------------------

export async function register(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body as RegisterInput;
    const result = await authService.register(input);

    sendCreated(res, result, 'Registration successful');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /auth/refresh
// ---------------------------------------------------------------------------

export async function refresh(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const input = req.body as RefreshInput;
    const tokens = await authService.refreshToken(input);

    sendSuccess(res, tokens, 'Token refreshed');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// POST /auth/logout
// ---------------------------------------------------------------------------

export async function logout(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AuthError('Authentication required');
    }

    await authService.logout(req.user.userId);

    sendNoContent(res);
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// GET /auth/me
// ---------------------------------------------------------------------------

export async function me(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AuthError('Authentication required');
    }

    const profile = await authService.getProfile(req.user.userId);

    sendSuccess(res, profile, 'Profile retrieved');
  } catch (error) {
    next(error);
  }
}

// ---------------------------------------------------------------------------
// PUT /auth/change-password
// ---------------------------------------------------------------------------

export async function changePassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      throw new AuthError('Authentication required');
    }

    const input = req.body as ChangePasswordInput;
    await authService.changePassword(req.user.userId, input);

    sendSuccess(res, null, 'Password changed successfully. Please login again.');
  } catch (error) {
    next(error);
  }
}
