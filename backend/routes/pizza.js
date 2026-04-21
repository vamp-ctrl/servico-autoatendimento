// backend/routes/pizza.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/database');

// GET /api/pizza/tamanhos
router.get('/tamanhos', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM tamanhos_pizza WHERE ativo=1 ORDER BY ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/pizza/sabores
router.get('/sabores', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM sabores_pizza WHERE disponivel=1 ORDER BY categoria, ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/pizza/bordas
router.get('/bordas', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM bordas_pizza WHERE disponivel=1 ORDER BY ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/pizza/bebidas
router.get('/bebidas', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM bebidas WHERE disponivel=1 ORDER BY categoria, ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
