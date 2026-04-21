// server.js - Servidor principal
require('dotenv').config();

const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const cors       = require('cors');
const path       = require('path');

const app    = express();
const server = http.createServer(app);

// Socket.io com CORS liberado para desenvolvimento
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PATCH'] }
});

// Torna io disponível globalmente para as rotas
global.io = io;

// ============================================================
// Middlewares
// ============================================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve arquivos estáticos
app.use('/tablet', express.static(path.join(__dirname, '../frontend/tablet')));
app.use('/admin',  express.static(path.join(__dirname, '../frontend/admin')));
app.use('/shared', express.static(path.join(__dirname, '../frontend/shared')));

// ============================================================
// Rotas da API
// ============================================================
app.use('/api/acai',    require('./routes/acai'));
app.use('/api/pizza',   require('./routes/pizza'));
app.use('/api/pedidos', require('./routes/pedidos'));
app.use('/api/cardapio', require('./routes/cardapio'));

// Rota raiz → redireciona para tablet
app.get('/', (req, res) => res.redirect('/tablet'));

// ============================================================
// Socket.io - Eventos
// ============================================================
io.on('connection', (socket) => {
  console.log('🔌 Cliente conectado:', socket.id);

  socket.on('disconnect', () => {
    console.log('🔌 Cliente desconectado:', socket.id);
  });
});

// ============================================================
// Impressão automática ao receber novo pedido
// ============================================================
const { imprimirComanda } = require('./config/printer');

// Monta estrutura de impressão a partir do pedido completo
function montarDadosImpressao(pedido) {
  const itensFormatados = (pedido.itens || []).map(item => {
    const detalhes = [];
    let descricao  = '';

    if (item.tipo_item === 'acai') {
      descricao = `Acai ${item.tamanho_acai_nome || ''}`.trim();
      (item.acompanhamentos || []).forEach(ac => {
        const extra = ac.tipo === 'extra' ? ` (+R$${Number(ac.preco).toFixed(2)})` : '';
        detalhes.push(`${ac.acompanhamento_nome}${extra}`);
      });
    } else if (item.tipo_item === 'copo_montado') {
      descricao = `Copo Montado: ${item.copo_montado_nome || ''}`;
    } else if (item.tipo_item === 'pizza') {
      descricao = `Pizza ${item.tamanho_pizza_nome || ''} - ${item.sabor_pizza_nome || ''}`;
      if (item.borda_nome) detalhes.push(`Borda: ${item.borda_nome}`);
    } else if (item.tipo_item === 'bebida') {
      descricao = `${item.bebida_nome || 'Bebida'}`;
    }

    return {
      quantidade:    item.quantidade,
      descricao,
      detalhes,
      preco_unitario: item.preco_unitario,
      observacoes:   item.observacoes
    };
  });

  return { ...pedido, itens: itensFormatados };
}

// Escuta o evento emitido pelas rotas
io.on('connection', () => {}); // placeholder

// Intercepta emissão para imprimir automaticamente
const originalEmit = io.emit.bind(io);
io.emit = function(event, ...args) {
  if (event === 'novo_pedido' && args[0]) {
    const dados = montarDadosImpressao(args[0]);
    imprimirComanda(dados).catch(err =>
      console.error('Erro de impressão automática:', err)
    );
  }
  return originalEmit(event, ...args);
};

// ============================================================
// Inicia servidor
// ============================================================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log(`║  Sistema Autoatendimento rodando         ║`);
  console.log(`║  Porta: ${PORT}                           ║`);
  console.log(`║                                          ║`);
  console.log(`║  Tablet : http://localhost:${PORT}/tablet ║`);
  console.log(`║  Admin  : http://localhost:${PORT}/admin  ║`);
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});
