import prisma from '../utils/prismaClient.js';
import { createProductSchema, patchProductSchema, listQuerySchema } from '../validators/product.validator.js';
import { getPricingWithRetry } from '../services/pricing.service.js';

function formatProductWithFinalPrice(product, pricing) {
  const baseCost = Number(product.baseCost); // Decimal -> string/Decimal
  const final_price = +(baseCost * pricing.markup * (1 + pricing.taxRate)).toFixed(2);
  return {
    ...product,
    final_price
  };
}

export async function createProduct(req, res, next) {
  try {
    const parsed = createProductSchema.parse(req.body);

    // Check duplicate SKU
    const existing = await prisma.product.findUnique({ where: { sku: parsed.sku }});
    if (existing) {
      return res.status(409).json({ error: 'duplicate_sku' });
    }

    // Save product
    const created = await prisma.product.create({
      data: {
        sku: parsed.sku,
        name: parsed.name,
        baseCost: parsed.baseCost,
        currency: parsed.currency,
        tags: parsed.tags
      }
    });

    // Get pricing (with retry)
    try {
      const pricing = await getPricingWithRetry();
      const productWithPrice = formatProductWithFinalPrice(created, pricing);
      return res.status(201).json(productWithPrice);
    } catch (err) {
      // pricing failed after retries
      return res.status(502).json({ error: 'pricing_unavailable' });
    }

  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'validation_error', details: err.errors });
    }
    next(err);
  }
}

export async function getProduct(req, res, next) {
  try {
    const { id } = req.params;
    const product = await prisma.product.findUnique({ where: { id }});
    if (!product) return res.status(404).json({ error: 'not_found' });

    try {
      const pricing = await getPricingWithRetry();
      const productWithPrice = formatProductWithFinalPrice(product, pricing);
      return res.json(productWithPrice);
    } catch (err) {
      return res.status(502).json({ error: 'pricing_unavailable' });
    }

  } catch (err) {
    next(err);
  }
}

export async function listProducts(req, res, next) {
  try {
    const parsed = listQuerySchema.parse(req.query);
    const limit = parsed.limit ?? 20;
    const offset = parsed.offset ?? 0;
    const q = parsed.q;

    const where = q ? {
      OR: [
        { sku: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        // tags search simple: any tag contains q
        { tags: { has: q } }
      ]
    } : {};

    const products = await prisma.product.findMany({
      where,
      take: limit,
      skip: offset,
      orderBy: { createdAt: 'desc' }
    });

    // Do NOT return final_price in list
    return res.json({
      count: products.length,
      items: products
    });

  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'validation_error', details: err.errors });
    }
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const parsed = patchProductSchema.parse(req.body);

    const existing = await prisma.product.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ error: 'not_found' });

    // If SKU provided, check duplicate
    if (parsed.sku && parsed.sku !== existing.sku) {
      const dup = await prisma.product.findUnique({ where: { sku: parsed.sku }});
      if (dup) return res.status(409).json({ error: 'duplicate_sku' });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        sku: parsed.sku ?? undefined,
        name: parsed.name ?? undefined,
        baseCost: parsed.baseCost ?? undefined,
        currency: parsed.currency ?? undefined,
        tags: parsed.tags ?? undefined
      }
    });

    try {
      const pricing = await getPricingWithRetry();
      const productWithPrice = formatProductWithFinalPrice(updated, pricing);
      return res.json(productWithPrice);
    } catch (err) {
      return res.status(502).json({ error: 'pricing_unavailable' });
    }

  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'validation_error', details: err.errors });
    }
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    // Ensure exists
    const existing = await prisma.product.findUnique({ where: { id }});
    if (!existing) return res.status(404).json({ error: 'not_found' });

    await prisma.product.delete({ where: { id }});
    return res.status(204).send();

  } catch (err) {
    next(err);
  }
}
