// ============================================================================
// Nebim V3 ERP - Zod Validation Middleware
// ============================================================================

import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { ValidationError } from '../shared/errors/AppError';

// ---------------------------------------------------------------------------
// Validation targets
// ---------------------------------------------------------------------------

type ValidationTarget = 'body' | 'query' | 'params';

// ---------------------------------------------------------------------------
// Validate middleware factory
// ---------------------------------------------------------------------------

/**
 * Validate request body, query, or params using a Zod schema.
 *
 * @example
 * router.post('/items', validate(createItemSchema), createItem);
 * router.get('/items', validate(listItemsQuerySchema, 'query'), listItems);
 * router.get('/items/:id', validate(idParamSchema, 'params'), getItem);
 */
export function validate(
  schema: ZodSchema,
  target: ValidationTarget = 'body',
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const data = schema.parse(req[target]);

      // Replace the original data with the parsed (and transformed) data
      // This ensures defaults and transformations are applied
      (req as Record<string, unknown>)[target] = data;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.errors.map((err) => ({
          field: err.path.join('.'),
          message: err.message,
          code: err.code,
        }));

        next(
          new ValidationError(
            'Validation failed',
            formattedErrors,
          ),
        );
        return;
      }

      next(error);
    }
  };
}

/**
 * Validate multiple targets at once.
 *
 * @example
 * router.put(
 *   '/items/:id',
 *   validateMultiple({ params: idParamSchema, body: updateItemSchema }),
 *   updateItem,
 * );
 */
export function validateMultiple(
  schemas: Partial<Record<ValidationTarget, ZodSchema>>,
) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const allErrors: Array<{ target: string; field: string; message: string; code: string }> = [];

    for (const [target, schema] of Object.entries(schemas)) {
      if (!schema) continue;

      const result = schema.safeParse(req[target as ValidationTarget]);

      if (result.success) {
        (req as Record<string, unknown>)[target] = result.data;
      } else {
        for (const err of result.error.errors) {
          allErrors.push({
            target,
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
          });
        }
      }
    }

    if (allErrors.length > 0) {
      next(new ValidationError('Validation failed', allErrors));
      return;
    }

    next();
  };
}
