import { z } from 'zod';

const skuRegex = /^[A-Za-z0-9_-]{3,32}$/;

export const createProductSchema = z.object({
  sku: z.string().regex(skuRegex),
  name: z.string().min(1).max(120),
  baseCost: z.number().nonnegative(),
  currency: z.string().length(3).regex(/^[A-Z]{3}$/),
  tags: z.array(z.string().min(1).max(20)).max(10)
});

export const patchProductSchema = z.object({
  sku: z.string().regex(skuRegex).optional(),
  name: z.string().min(1).max(120).optional(),
  baseCost: z.number().nonnegative().optional(),
  currency: z.string().length(3).regex(/^[A-Z]{3}$/).optional(),
  tags: z.array(z.string().min(1).max(20)).max(10).optional()
}).refine(data => Object.keys(data).length > 0, { message: "At least one field must be provided" });

export const listQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).optional(),
  offset: z.coerce.number().int().min(0).optional(),
  q: z.string().min(1).max(64).optional()
});
