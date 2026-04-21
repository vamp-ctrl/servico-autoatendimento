// backend/routes/acai.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/database');

// GET /api/acai/tamanhos
router.get('/tamanhos', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM tamanhos_acai WHERE ativo=1 ORDER BY ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/acai/copos-montados
router.get('/copos-montados', async (req, res) => {
  const [rows] = await db.query('SELECT id, nome, descricao, disponivel FROM copos_montados WHERE disponivel=1 ORDER BY id');
  res.json(rows);
});

// GET /api/acai/acompanhamentos
router.get('/acompanhamentos', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM acompanhamentos WHERE disponivel=1 ORDER BY ordem'
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
