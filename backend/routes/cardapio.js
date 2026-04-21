// backend/routes/cardapio.js
// Rotas de gestão do cardápio (admin)
const express = require('express');
const router  = express.Router();
const db      = require('../config/database');

// ═══════════════════════════════════════════════
// AÇAÍ - TAMANHOS
// ═══════════════════════════════════════════════
router.get('/acai/tamanhos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tamanhos_acai ORDER BY ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/acai/tamanhos', async (req, res) => {
  const { nome, volume_ml, preco, acompanhamentos_gratis, ordem, ativo } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO tamanhos_acai (nome,volume_ml,preco,acompanhamentos_gratis,ordem,ativo) VALUES (?,?,?,?,?,?)',
      [nome, volume_ml||0, preco, acompanhamentos_gratis||0, ordem||0, ativo!==false?1:0]
    );
    const [[row]] = await db.query('SELECT * FROM tamanhos_acai WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/acai/tamanhos/:id', async (req, res) => {
  const { nome, volume_ml, preco, acompanhamentos_gratis, ordem, ativo } = req.body;
  try {
    await db.query(
      'UPDATE tamanhos_acai SET nome=?,volume_ml=?,preco=?,acompanhamentos_gratis=?,ordem=?,ativo=? WHERE id=?',
      [nome, volume_ml||0, preco, acompanhamentos_gratis||0, ordem||0, ativo?1:0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM tamanhos_acai WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/acai/tamanhos/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM tamanhos_acai WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// AÇAÍ - ACOMPANHAMENTOS
// ═══════════════════════════════════════════════
router.get('/acai/acompanhamentos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM acompanhamentos ORDER BY ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/acai/acompanhamentos', async (req, res) => {
  const { nome, preco_extra, disponivel, ordem } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO acompanhamentos (nome,preco_extra,disponivel,ordem) VALUES (?,?,?,?)',
      [nome, preco_extra||0, disponivel!==false?1:0, ordem||0]
    );
    const [[row]] = await db.query('SELECT * FROM acompanhamentos WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/acai/acompanhamentos/:id', async (req, res) => {
  const { nome, preco_extra, disponivel, ordem } = req.body;
  try {
    await db.query(
      'UPDATE acompanhamentos SET nome=?,preco_extra=?,disponivel=?,ordem=? WHERE id=?',
      [nome, preco_extra||0, disponivel?1:0, ordem||0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM acompanhamentos WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/acai/acompanhamentos/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM acompanhamentos WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// AÇAÍ - COPOS MONTADOS
// ═══════════════════════════════════════════════
router.get('/acai/copos-montados', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM copos_montados ORDER BY id');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/acai/copos-montados', async (req, res) => {
  const { nome, descricao, disponivel } = req.body;
  const [r] = await db.query(
    'INSERT INTO copos_montados (nome,descricao,disponivel) VALUES (?,?,?)',
    [nome, descricao||'', disponivel!==false?1:0]
  );
});

router.put('/acai/copos-montados/:id', async (req, res) => {
  const { nome, descricao, disponivel } = req.body;
  await db.query(
    'UPDATE copos_montados SET nome=?,descricao=?,disponivel=? WHERE id=?',
    [nome, descricao||'', disponivel?1:0, req.params.id]
  );
});

router.delete('/acai/copos-montados/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM copos_montados WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// PIZZA - TAMANHOS
// ═══════════════════════════════════════════════
router.get('/pizza/tamanhos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM tamanhos_pizza ORDER BY ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/pizza/tamanhos', async (req, res) => {
  const { nome, descricao, fatias, preco_base, ativo, ordem } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO tamanhos_pizza (nome,descricao,fatias,preco_base,ativo,ordem) VALUES (?,?,?,?,?,?)',
      [nome, descricao||'', fatias||0, preco_base, ativo!==false?1:0, ordem||0]
    );
    const [[row]] = await db.query('SELECT * FROM tamanhos_pizza WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/pizza/tamanhos/:id', async (req, res) => {
  const { nome, descricao, fatias, preco_base, ativo, ordem } = req.body;
  try {
    await db.query(
      'UPDATE tamanhos_pizza SET nome=?,descricao=?,fatias=?,preco_base=?,ativo=?,ordem=? WHERE id=?',
      [nome, descricao||'', fatias||0, preco_base, ativo?1:0, ordem||0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM tamanhos_pizza WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/pizza/tamanhos/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM tamanhos_pizza WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// PIZZA - SABORES
// ═══════════════════════════════════════════════
router.get('/pizza/sabores', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM sabores_pizza ORDER BY categoria, ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/pizza/sabores', async (req, res) => {
  const { nome, descricao, categoria, disponivel, ordem } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO sabores_pizza (nome,descricao,categoria,disponivel,ordem) VALUES (?,?,?,?,?)',
      [nome, descricao||'', categoria||'Salgada', disponivel!==false?1:0, ordem||0]
    );
    const [[row]] = await db.query('SELECT * FROM sabores_pizza WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/pizza/sabores/:id', async (req, res) => {
  const { nome, descricao, categoria, disponivel, ordem } = req.body;
  try {
    await db.query(
      'UPDATE sabores_pizza SET nome=?,descricao=?,categoria=?,disponivel=?,ordem=? WHERE id=?',
      [nome, descricao||'', categoria||'Salgada', disponivel?1:0, ordem||0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM sabores_pizza WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/pizza/sabores/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM sabores_pizza WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// PIZZA - BORDAS
// ═══════════════════════════════════════════════
router.get('/pizza/bordas', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bordas_pizza ORDER BY ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/pizza/bordas', async (req, res) => {
  const { nome, preco, disponivel, ordem } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO bordas_pizza (nome,preco,disponivel,ordem) VALUES (?,?,?,?)',
      [nome, preco||0, disponivel!==false?1:0, ordem||0]
    );
    const [[row]] = await db.query('SELECT * FROM bordas_pizza WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/pizza/bordas/:id', async (req, res) => {
  const { nome, preco, disponivel, ordem } = req.body;
  try {
    await db.query(
      'UPDATE bordas_pizza SET nome=?,preco=?,disponivel=?,ordem=? WHERE id=?',
      [nome, preco||0, disponivel?1:0, ordem||0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM bordas_pizza WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/pizza/bordas/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM bordas_pizza WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

// ═══════════════════════════════════════════════
// BEBIDAS
// ═══════════════════════════════════════════════
router.get('/bebidas', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM bebidas ORDER BY categoria, ordem');
    res.json(rows);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.post('/bebidas', async (req, res) => {
  const { nome, descricao, categoria, preco, disponivel, ordem } = req.body;
  try {
    const [r] = await db.query(
      'INSERT INTO bebidas (nome,descricao,categoria,preco,disponivel,ordem) VALUES (?,?,?,?,?,?)',
      [nome, descricao||'', categoria||'Outros', preco, disponivel!==false?1:0, ordem||0]
    );
    const [[row]] = await db.query('SELECT * FROM bebidas WHERE id=?', [r.insertId]);
    res.status(201).json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.put('/bebidas/:id', async (req, res) => {
  const { nome, descricao, categoria, preco, disponivel, ordem } = req.body;
  try {
    await db.query(
      'UPDATE bebidas SET nome=?,descricao=?,categoria=?,preco=?,disponivel=?,ordem=? WHERE id=?',
      [nome, descricao||'', categoria||'Outros', preco, disponivel?1:0, ordem||0, req.params.id]
    );
    const [[row]] = await db.query('SELECT * FROM bebidas WHERE id=?', [req.params.id]);
    res.json(row);
  } catch(e) { res.status(500).json({ error: e.message }); }
});

router.delete('/bebidas/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM bebidas WHERE id=?', [req.params.id]);
    res.json({ success: true });
  } catch(e) { res.status(500).json({ error: e.message }); }
});

module.exports = router;
