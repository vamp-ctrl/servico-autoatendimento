// backend/routes/pedidos.js
const express = require('express');
const router  = express.Router();
const db      = require('../config/database');

// ============================================================
// Gera número de pedido sequencial por dia: PED-20240101-001
// ============================================================
async function gerarNumeroPedido(conn) {
  const hoje = new Date().toISOString().slice(0, 10);

  await conn.query(
    `INSERT INTO sequencia_pedidos (data_ref, ultimo_numero)
     VALUES (?, 1)
     ON DUPLICATE KEY UPDATE ultimo_numero = ultimo_numero + 1`,
    [hoje]
  );

  const [[seq]] = await conn.query(
    'SELECT ultimo_numero FROM sequencia_pedidos WHERE data_ref = ?',
    [hoje]
  );

  const num = String(seq.ultimo_numero).padStart(3, '0');
  return `PED-${hoje.replace(/-/g, '')}-${num}`;
}

// ============================================================
// POST /api/pedidos  - Cria um pedido completo
// ============================================================
router.post('/', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const { tipo, mesa, tipo_consumo, observacoes, itens } = req.body;

    if (!tipo || !itens || !itens.length) {
      return res.status(400).json({ error: 'Dados incompletos: tipo e itens são obrigatórios' });
    }

    let total = 0;
    for (const item of itens) {
      let precoItem = 0;
      if (item.tipo_item === 'copo_montado') {
        precoItem = parseFloat(item.preco_unitario || 0);
        if (!item.preco_unitario && item.tamanho_acai_id) {
          const [[tam]] = await conn.query('SELECT preco FROM tamanhos_acai WHERE id = ?', [item.tamanho_acai_id]);
          if (tam) precoItem = parseFloat(tam.preco);
        }
      } else {
        precoItem = parseFloat(item.preco_unitario || 0);
      }
      total += precoItem * (item.quantidade || 1);
      if (item.acompanhamentos) {
        for (const ac of item.acompanhamentos) {
          if (ac.tipo === 'extra') total += parseFloat(ac.preco || 0);
        }
      }
    }

    const numeroPedido = await gerarNumeroPedido(conn);

    // PostgreSQL: usa RETURNING id em vez de insertId
    const [pedidoRows] = await conn.query(
      `INSERT INTO pedidos (numero_pedido, tipo, mesa, tipo_consumo, observacoes, total)
       VALUES (?, ?, ?, ?, ?, ?) RETURNING id`,
      [numeroPedido, tipo, mesa || null, tipo_consumo || 'local', observacoes || null, total]
    );
    const pedidoId = pedidoRows[0].id;

    for (const item of itens) {
      let precoUnitario = item.preco_unitario || 0;
      if (item.tipo_item === 'copo_montado' && !precoUnitario && item.tamanho_acai_id) {
        const [[tam]] = await conn.query('SELECT preco FROM tamanhos_acai WHERE id = ?', [item.tamanho_acai_id]);
        if (tam) precoUnitario = parseFloat(tam.preco);
      }

      const [itemRows] = await conn.query(
        `INSERT INTO itens_pedido
         (pedido_id, tipo_item, tamanho_acai_id, copo_montado_id,
          tamanho_pizza_id, sabor_pizza_id, borda_pizza_id, bebida_id,
          quantidade, preco_unitario, observacoes)
         VALUES (?,?,?,?,?,?,?,?,?,?,?) RETURNING id`,
        [
          pedidoId,
          item.tipo_item,
          item.tamanho_acai_id   || null,
          item.copo_montado_id   || null,
          item.tamanho_pizza_id  || null,
          item.sabor_pizza_id    || null,
          item.borda_pizza_id    || null,
          item.bebida_id         || null,
          item.quantidade        || 1,
          precoUnitario,
          item.observacoes       || null
        ]
      );
      const itemId = itemRows[0].id;

      if (item.acompanhamentos && item.acompanhamentos.length > 0) {
        for (const ac of item.acompanhamentos) {
          await conn.query(
            `INSERT INTO itens_acompanhamentos
             (item_pedido_id, acompanhamento_id, tipo, preco)
             VALUES (?,?,?,?)`,
            [itemId, ac.acompanhamento_id, ac.tipo, ac.preco || 0]
          );
        }
      }
    }

    await conn.commit();

    const pedidoCompleto = await buscarPedidoCompleto(pedidoId);
    if (global.io) global.io.emit('novo_pedido', pedidoCompleto);

    res.status(201).json({ success: true, pedido: pedidoCompleto });

  } catch (err) {
    await conn.rollback();
    console.error('Erro ao criar pedido:', err);
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ============================================================
// GET /api/pedidos
// ============================================================
router.get('/', async (req, res) => {
  try {
    const { data, tipo, status } = req.query;

    let where = [];
    let params = [];

    if (data) {
      where.push('DATE(p.criado_em) = ?');
      params.push(data);
    } else {
      where.push('DATE(p.criado_em) = CURRENT_DATE');
    }

    if (tipo)   { where.push('p.tipo = ?');   params.push(tipo); }
    if (status) { where.push('p.status = ?'); params.push(status); }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const [pedidos] = await db.query(
      `SELECT p.*, pg.forma AS pagamento_forma, pg.pago_em
       FROM pedidos p
       LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
       ${whereStr}
       ORDER BY p.criado_em DESC`,
      params
    );

    res.json(pedidos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// GET /api/pedidos/relatorio/dia
// ============================================================
router.get('/relatorio/dia', async (req, res) => {
  try {
    const data = req.query.data || new Date().toISOString().slice(0, 10);

    const [[rel]] = await db.query(
      'SELECT * FROM v_relatorio_diario WHERE data = ?',
      [data]
    );

    const [pedidos] = await db.query(
      `SELECT p.id, p.numero_pedido, p.tipo, p.mesa, p.total, p.status,
              p.criado_em, pg.forma, pg.pago_em
       FROM pedidos p
       LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
       WHERE DATE(p.criado_em) = ? AND p.status != 'cancelado'
       ORDER BY p.criado_em DESC`,
      [data]
    );

    res.json({
      data,
      resumo: rel || { total_pedidos: 0, total_pix: 0, total_credito: 0, total_debito: 0, total_dinheiro: 0, total_geral: 0 },
      pedidos
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// GET /api/pedidos/historico/datas
// ============================================================
router.get('/historico/datas', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT DATE(criado_em) AS data, COUNT(*) AS total_pedidos, SUM(total) AS faturamento
       FROM pedidos WHERE status != 'cancelado'
       GROUP BY DATE(criado_em)
       ORDER BY data DESC
       LIMIT 60`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// GET /api/pedidos/:id
// ============================================================
router.get('/:id', async (req, res) => {
  try {
    const pedido = await buscarPedidoCompleto(req.params.id);
    if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });
    res.json(pedido);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// PATCH /api/pedidos/:id/status
// ============================================================
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const statusValidos = ['aguardando','preparando','pronto','entregue','cancelado'];
    if (!statusValidos.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    await db.query('UPDATE pedidos SET status=$1 WHERE id=$2', [status, req.params.id]);

    const pedido = await buscarPedidoCompleto(req.params.id);
    if (global.io) global.io.emit('pedido_atualizado', pedido);

    res.json({ success: true, pedido });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// POST /api/pedidos/:id/pagamento
// ============================================================
router.post('/:id/pagamento', async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    const pedidoId = req.params.id;
    const { forma, valor_recebido, precisa_troco } = req.body;

    const [[pedido]] = await conn.query('SELECT * FROM pedidos WHERE id=?', [pedidoId]);
    if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });

    let troco = null;
    if (forma === 'dinheiro' && valor_recebido && precisa_troco) {
      troco = parseFloat(valor_recebido) - parseFloat(pedido.total);
    }

    await conn.query(
      `INSERT INTO pagamentos (pedido_id, forma, valor, precisa_troco, valor_recebido, troco)
       VALUES (?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE
         forma=VALUES(forma), valor=VALUES(valor),
         precisa_troco=VALUES(precisa_troco),
         valor_recebido=VALUES(valor_recebido),
         troco=VALUES(troco),
         pago_em=NOW()`,
      [pedidoId, forma, pedido.total, precisa_troco ? true : false, valor_recebido || null, troco]
    );

    await conn.query("UPDATE pedidos SET status='entregue' WHERE id=?", [pedidoId]);
    await conn.commit();

    const pedidoCompleto = await buscarPedidoCompleto(pedidoId);
    if (global.io) global.io.emit('pedido_pago', pedidoCompleto);

    res.json({ success: true, pedido: pedidoCompleto });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    conn.release();
  }
});

// ============================================================
// POST /api/pedidos/:id/reimprimir
// ============================================================
router.post('/:id/reimprimir', async (req, res) => {
  try {
    const { imprimirComanda } = require('../config/printer');
    const pedido = await buscarPedidoCompleto(req.params.id);
    if (!pedido) return res.status(404).json({ error: 'Pedido não encontrado' });

    const itensFormatados = (pedido.itens || []).map(item => {
      const detalhes = [];
      let descricao = '';
      if (item.tipo_item === 'acai') {
        descricao = `Acai ${item.tamanho_acai_nome || ''}`.trim();
        (item.acompanhamentos || []).forEach(ac => {
          const extra = ac.tipo === 'extra' ? ` (+R$${Number(ac.preco).toFixed(2)})` : '';
          detalhes.push(`${ac.acompanhamento_nome}${extra}`);
        });
      } else if (item.tipo_item === 'copo_montado') {
        descricao = `Copo: ${item.copo_montado_nome || ''}`;
        if (item.tamanho_acai_nome) detalhes.push(`Tamanho: ${item.tamanho_acai_nome}`);
      } else if (item.tipo_item === 'pizza') {
        descricao = `Pizza ${item.tamanho_pizza_nome || ''} - ${item.sabor_pizza_nome || ''}`;
        if (item.borda_nome) detalhes.push(`Borda: ${item.borda_nome}`);
      } else if (item.tipo_item === 'bebida') {
        descricao = item.bebida_nome || 'Bebida';
      }
      return { quantidade: item.quantidade, descricao, detalhes, preco_unitario: item.preco_unitario, observacoes: item.observacoes };
    });

    await imprimirComanda({ ...pedido, itens: itensFormatados });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// Função auxiliar: busca pedido com todos os detalhes
// ============================================================
async function buscarPedidoCompleto(pedidoId) {
  const [[pedido]] = await db.query(
    `SELECT p.*, pg.forma AS pagamento_forma, pg.pago_em, pg.precisa_troco, pg.troco
     FROM pedidos p
     LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
     WHERE p.id = ?`,
    [pedidoId]
  );
  if (!pedido) return null;

  const [itens] = await db.query(
    `SELECT ip.*,
       ta.nome  AS tamanho_acai_nome,  ta.preco AS tamanho_acai_preco,
       cm.nome  AS copo_montado_nome,
       tp.nome  AS tamanho_pizza_nome, tp.preco_base,
       sp.nome  AS sabor_pizza_nome,   sp.categoria AS sabor_categoria,
       bp.nome  AS borda_nome,         bp.preco AS borda_preco,
       b.nome   AS bebida_nome,        b.categoria AS bebida_categoria
     FROM itens_pedido ip
     LEFT JOIN tamanhos_acai   ta ON ta.id = ip.tamanho_acai_id
     LEFT JOIN copos_montados  cm ON cm.id = ip.copo_montado_id
     LEFT JOIN tamanhos_pizza  tp ON tp.id = ip.tamanho_pizza_id
     LEFT JOIN sabores_pizza   sp ON sp.id = ip.sabor_pizza_id
     LEFT JOIN bordas_pizza    bp ON bp.id = ip.borda_pizza_id
     LEFT JOIN bebidas          b ON  b.id = ip.bebida_id
     WHERE ip.pedido_id = ?`,
    [pedidoId]
  );

  for (const item of itens) {
    if (item.tipo_item === 'acai') {
      const [acs] = await db.query(
        `SELECT ia.*, a.nome AS acompanhamento_nome
         FROM itens_acompanhamentos ia
         JOIN acompanhamentos a ON a.id = ia.acompanhamento_id
         WHERE ia.item_pedido_id = ?`,
        [item.id]
      );
      item.acompanhamentos = acs;
    }
  }

  pedido.itens = itens;
  return pedido;
}

module.exports = router;
