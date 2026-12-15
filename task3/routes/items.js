import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

function validateItemPayload(body) {
  const errors = [];
  const sku = typeof body.sku === 'string' ? body.sku.trim().toUpperCase() : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const category = typeof body.category === 'string' && body.category.trim()
    ? body.category.trim()
    : 'Electronics';
  const location = typeof body.location === 'string' && body.location.trim()
    ? body.location.trim()
    : 'Unassigned';

  const quantity = Number(body.quantity);
  const reorderLevel =
    body.reorderLevel !== undefined ? Number(body.reorderLevel) : Number(body.reorder_level ?? 5);
  const unitPrice =
    body.unitPrice !== undefined ? Number(body.unitPrice) : Number(body.unit_price ?? 0);

  if (!sku) errors.push('SKU is required.');
  if (!name) errors.push('Item name is required.');
  if (!Number.isInteger(quantity) || quantity < 0) {
    errors.push('Quantity must be a non-negative integer.');
  }
  if (!Number.isInteger(reorderLevel) || reorderLevel < 0) {
    errors.push('Reorder level must be a non-negative integer.');
  }
  if (Number.isNaN(unitPrice) || unitPrice < 0) {
    errors.push('Unit price must be a non-negative number.');
  }

  return {
    errors,
    data: { sku, name, category, location, quantity, reorderLevel, unitPrice },
  };
}

// GET /api/items
router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM inventory_items ORDER BY id DESC'
    );
    res.status(200).json(result.rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    const { errors, data } = validateItemPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const result = await pool.query(
      `INSERT INTO inventory_items
        (sku, name, category, location, quantity, reorder_level, unit_price)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        data.sku,
        data.name,
        data.category,
        data.location,
        data.quantity,
        data.reorderLevel,
        data.unitPrice,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An item with this SKU already exists.' });
    }
    next(err);
  }
});

// PUT /api/items/:id
router.put('/:id', async (req, res, next) => {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'Invalid item ID.' });
    }

    const { errors, data } = validateItemPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ error: errors.join(' ') });
    }

    const result = await pool.query(
      `UPDATE inventory_items
       SET sku = $1,
           name = $2,
           category = $3,
           location = $4,
           quantity = $5,
           reorder_level = $6,
           unit_price = $7,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [
        data.sku,
        data.name,
        data.category,
        data.location,
        data.quantity,
        data.reorderLevel,
        data.unitPrice,
        itemId,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inventory item not found.' });
    }

    res.status(200).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Another item already uses this SKU.' });
    }
    next(err);
  }
});

// DELETE /api/items/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'Invalid item ID.' });
    }

    const result = await pool.query(
      'DELETE FROM inventory_items WHERE id = $1 RETURNING *',
      [itemId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inventory item not found.' });
    }

    res.status(200).json({ message: 'Item deleted.', deleted: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;