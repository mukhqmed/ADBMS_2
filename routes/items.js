const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const { getClient } = require('../redis');

const KEY_PREFIX = 'student-app:item:';

function buildKey(id) {
  return `${KEY_PREFIX}${id}`;
}

// POST /items — Create a new product
router.post('/', async (req, res) => {
  try {
    const { name, description, value } = req.body;

    if (!name || !description || value === undefined) {
      return res.status(400).json({ error: 'name, description, and value are required.' });
    }

    const client = getClient();
    const productId = `prd-${uuidv4().split('-')[0]}`;
    const product = {
      id: productId,
      name,
      description,
      value: parseFloat(value),
      createdAt: new Date().toISOString(),
    };

    await client.set(buildKey(productId), JSON.stringify(product));
    res.status(201).json({ message: 'Product created successfully.', product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /items — List all products
router.get('/', async (req, res) => {
  try {
    const client = getClient();
    const keys = await client.keys(`${KEY_PREFIX}*`);

    if (!keys.length) return res.json([]);

    const values = await client.mGet(keys);
    const products = values
      .filter(Boolean)
      .map((v) => JSON.parse(v))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /items/:id — Get single product
router.get('/:id', async (req, res) => {
  try {
    const client = getClient();
    const data = await client.get(buildKey(req.params.id));

    if (!data) return res.status(404).json({ error: 'Product not found.' });

    res.json(JSON.parse(data));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /items/:id — Update a product
router.put('/:id', async (req, res) => {
  try {
    const client = getClient();
    const key = buildKey(req.params.id);
    const existing = await client.get(key);

    if (!existing) return res.status(404).json({ error: 'Product not found.' });

    const current = JSON.parse(existing);
    const { name, description, value } = req.body;

    const updated = {
      ...current,
      name: name ?? current.name,
      description: description ?? current.description,
      value: value !== undefined ? parseFloat(value) : current.value,
      updatedAt: new Date().toISOString(),
    };

    await client.set(key, JSON.stringify(updated));
    res.json({ message: 'Product updated successfully.', product: updated });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /items/:id — Delete a product
router.delete('/:id', async (req, res) => {
  try {
    const client = getClient();
    const deleted = await client.del(buildKey(req.params.id));

    if (!deleted) return res.status(404).json({ error: 'Product not found.' });

    res.json({ message: 'Product deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
