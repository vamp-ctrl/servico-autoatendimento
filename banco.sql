-- ============================================
-- SISTEMA DE AUTOATENDIMENTO - BANCO DE DADOS
-- PostgreSQL (Render)
-- ============================================

-- ============================================
-- AÇAITERIA
-- ============================================

CREATE TABLE IF NOT EXISTS tamanhos_acai (
  id                    SERIAL PRIMARY KEY,
  nome                  VARCHAR(50)  NOT NULL,
  volume_ml             INT          NOT NULL,
  preco                 NUMERIC(10,2) NOT NULL,
  acompanhamentos_gratis INT          NOT NULL DEFAULT 0,
  ativo                 BOOLEAN      NOT NULL DEFAULT TRUE,
  ordem                 INT          NOT NULL DEFAULT 0
);

-- INSERIR TAMANHOS CORRETOS DO AÇAÍ
INSERT INTO tamanhos_acai (nome, volume_ml, preco, acompanhamentos_gratis, ordem) VALUES
('296ml',    296, 19.00, 4, 1),
('414ml',    414, 23.00, 5, 2),
('473ml',    473, 27.00, 5, 3),
('710ml',    710, 35.00, 6, 4),
('945ml',    945, 47.00, 6, 5),
('1000ml',  1000, 59.00, 6, 6)
ON CONFLICT (id) DO UPDATE SET 
  preco = EXCLUDED.preco,
  acompanhamentos_gratis = EXCLUDED.acompanhamentos_gratis;

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS acompanhamentos (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  preco_extra NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  disponivel  BOOLEAN      NOT NULL DEFAULT TRUE,
  ordem       INT          NOT NULL DEFAULT 0
);

-- INSERIR ACOMPANHAMENTOS GRÁTIS (preco_extra = 0)
INSERT INTO acompanhamentos (nome, preco_extra, ordem) VALUES
('Coco ralado', 0.00, 1),
('Canudo waffle', 0.00, 2),
('Uva', 0.00, 3),
('Ninho', 0.00, 4),
('Oreo', 0.00, 5),
('Flocos de arroz', 0.00, 6),
('Granulado de chocolate', 0.00, 7),
('Manga', 0.00, 8),
('Cobertura de chocolate', 0.00, 9),
('Calda de morango', 0.00, 10),
('Bis branco', 0.00, 11),
('Bis', 0.00, 12),
('Calda de caramelo', 0.00, 13),
('Calda de menta', 0.00, 14),
('Mucilon', 0.00, 15),
('Banana', 0.00, 16),
('Paçoca', 0.00, 17),
('Granola', 0.00, 18),
('Leite condensado', 0.00, 19),
('Maçã', 0.00, 20),
('Jujuba', 0.00, 21),
('Amendoim', 0.00, 22),
('Doce de leite', 0.00, 23),
('Marshmallow', 0.00, 24),
('Chantilly', 0.00, 25),
('Cereais', 0.00, 26),
('Cobertura de chocolate branco', 0.00, 27),
('Cobertura de limão', 0.00, 29),
('Cobertura de maracujá', 0.00, 30)
ON CONFLICT (id) DO NOTHING;

-- INSERIR ACOMPANHAMENTOS PAGOS (preco_extra > 0)
INSERT INTO acompanhamentos (nome, preco_extra, ordem) VALUES
('Morango', 4.00, 27),
('Cereja', 3.00, 28),
('Kiwi', 4.00, 29),
('Nutella', 4.00, 30),
('Ovomaltine', 3.00, 31),
('Creme de cupuaçu', 3.00, 32)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS copos_montados (
  id          SERIAL PRIMARY KEY,
  nome        VARCHAR(100) NOT NULL,
  ingredientes TEXT,
  preco       NUMERIC(10,2) NOT NULL,
  tamanho_id  INT REFERENCES tamanhos_acai(id) ON DELETE SET NULL,
  disponivel  BOOLEAN NOT NULL DEFAULT TRUE
);

-- INSERIR COPOS MONTADOS
INSERT INTO copos_montados (nome, ingredientes, preco, tamanho_id) VALUES
('Tentação de Morango', 'Leite condensado, Ninho, Banana, Cereja, Morango', 19.00, 1),
('3 Camadas de Ninho', 'Ninho, Leite condensado, Banana, Nutella', 23.00, 2),
('Açaí Dubai', 'Leite condensado, Banana, Paçoca, Morango, Nutella', 27.00, 3),
('Açaí Joe Goldberg', 'Leite condensado, Ninho, Canudo waffle, Ovomaltine, Cereja', 35.00, 4),
('Açaí Sensação', 'Ninho, Ovomaltine, Banana, Morango, Nutella', 35.00, 4),
('Berlim', 'Leite condensado, Ninho, Banana, Ovomaltine, Nutella', 47.00, 5),
('Duplo Bis', 'Leite condensado, Banana, Ovomaltine, Bis, Bis branco', 47.00, 5),
('Duplo Ninho', 'Leite condensado, Ninho, Banana, Creme de Ninho, Morango', 59.00, 6),
('Explosão', 'Leite condensado, Ninho, Banana, Morango, Ovomaltine', 59.00, 6),
('Floresta Negra', 'Leite condensado, Banana, Ovomaltine, Look, Nutella', 59.00, 6),
('Queridinho', 'Leite condensado, Ninho, Banana, Chantilly, Morango', 47.00, 5),
('Sugestão do Chefe', 'Leite condensado, Ninho, Ovomaltine, Oreo, Chantilly', 59.00, 6),
('Tropical', 'Leite condensado, Ninho, Banana, Creme de Ninho, Cupuaçu', 47.00, 5)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- PIZZARIA
-- ============================================

CREATE TABLE IF NOT EXISTS tamanhos_pizza (
  id         SERIAL PRIMARY KEY,
  nome       VARCHAR(10)  NOT NULL,
  descricao  VARCHAR(100),
  fatias     INT,
  preco_base NUMERIC(10,2) NOT NULL,
  max_sabores INT NOT NULL DEFAULT 2,
  ativo      BOOLEAN NOT NULL DEFAULT TRUE,
  ordem      INT     NOT NULL DEFAULT 0
);

-- INSERIR TAMANHOS CORRETOS DA PIZZA
INSERT INTO tamanhos_pizza (nome, descricao, fatias, preco_base, max_sabores, ordem) VALUES
('P',  '4 fatias - 25cm',   4,  50.00, 2, 1),
('M',  '8 fatias - 30cm',   8,  60.00, 2, 2),
('G',  '10 fatias - 35cm',  10,  70.00, 3, 3),
('GG', '12 fatias - 40cm', 12,  80.00, 3, 4)
ON CONFLICT (id) DO UPDATE SET 
  preco_base = EXCLUDED.preco_base,
  max_sabores = EXCLUDED.max_sabores;

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS sabores_pizza (
  id         SERIAL PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  descricao  TEXT,
  categoria  VARCHAR(50) DEFAULT 'Salgada',
  preco_adicional NUMERIC(10,2) DEFAULT 0,
  disponivel BOOLEAN NOT NULL DEFAULT TRUE,
  ordem      INT     NOT NULL DEFAULT 0
);

-- INSERIR SABORES DA PIZZA (TODOS COM PREÇO 0 - GRÁTIS)
INSERT INTO sabores_pizza (nome, descricao, categoria, preco_adicional, ordem) VALUES
('2 Queijos', 'Molho de tomate, queijo mussarela, requeijão cremoso e orégano', 'Salgada', 0, 1),
('3 Queijos', 'Molho de tomate, queijo mussarela, requeijão cremoso, provolone e orégano', 'Salgada', 0, 2),
('4 Queijos', 'Molho de tomate, queijo mussarela, queijo provolone, queijo parmesão, requeijão cremoso, azeitona e orégano', 'Salgada', 0, 3),
('A Bolonhesa', 'Molho de tomate, queijo mussarela, carne moída, presunto e orégano', 'Salgada', 0, 4),
('Alho e Óleo', 'Molho de tomate, queijo mussarela, alho crocante e orégano', 'Salgada', 0, 5),
('Americana', 'Molho de tomate, queijo mussarela, bacon, ovo, azeitona e orégano', 'Salgada', 0, 6),
('Atum', 'Molho de tomate, queijo mussarela, atum tradicional e orégano', 'Salgada', 0, 7),
('Bacon', 'Molho de tomate, queijo mussarela, bacon e orégano', 'Salgada', 0, 8),
('Bacon Acebolado', 'Molho de tomate, queijo mussarela, bacon, cebola, azeitona e orégano', 'Salgada', 0, 9),
('Baiana', 'Molho de tomate, queijo mussarela, calabresa moída, ovo, pimenta calabresa, cebola e orégano', 'Salgada', 0, 10),
('Banana com Canela', 'Queijo mussarela, banana, leite condensado e canela', 'Doce', 0, 11),
('Beijinho', 'Queijo mussarela, leite condensado e coco ralado', 'Doce', 0, 12),
('Brasileira', 'Molho de tomate, queijo mussarela, bacon, cebola, tomate em rodelas e orégano', 'Salgada', 0, 13),
('Caipira', 'Molho de tomate, queijo mussarela, frango desfiado, milho, requeijão cremoso, tomate em rodelas e orégano', 'Salgada', 0, 14),
('Calabresa', 'Molho de tomate, queijo mussarela, calabresa e orégano', 'Salgada', 0, 15),
('Calabresa Acebolada', 'Molho de tomate, queijo mussarela, calabresa, cebola e orégano', 'Salgada', 0, 16),
('Calabresa Cremosa', 'Molho de tomate, queijo mussarela, calabresa, requeijão cremoso, cebola, azeitona e orégano', 'Salgada', 0, 17),
('Carne Seca', 'Molho de tomate, queijo mussarela, carne seca, requeijão cremoso e orégano', 'Salgada', 0, 18),
('Cereja', 'Queijo mussarela, ganache de chocolate, chocolate ao leite e cereja', 'Doce', 0, 19),
('Champion', 'Molho de tomate, queijo mussarela, champignon, bacon, requeijão cremoso e orégano', 'Salgada', 0, 20),
('Chefe da Casa', 'Molho de tomate, queijo mussarela, presunto, frango desfiado, rodelas de tomate, requeijão cremoso, cebola, azeitona e orégano', 'Salgada', 0, 21),
('Costela', 'Molho de tomate, queijo mussarela, costela desfiada e requeijão cremoso e orégano', 'Salgada', 0, 22),
('Frango com Requeijão', 'Molho de tomate, queijo mussarela, requeijão cremoso, frango desfiado, azeitona e orégano', 'Salgada', 0, 23),
('Italiana', 'Molho de tomate, queijo mussarela, queijo parmesão, tomate em rodelas, azeitona e orégano', 'Salgada', 0, 24),
('Lombinho', 'Molho de tomate, queijo mussarela, lombinho, cebola, catupiry, azeitona e orégano', 'Salgada', 0, 25),
('Margherita', 'Molho de tomate, queijo mussarela, manjericão e orégano', 'Salgada', 0, 26),
('Mexicana', 'Molho de tomate, queijo mussarela, calabresa ralada, pimentão, cebola, pimenta calabresa, azeitona, pimenta biquinho e orégano', 'Salgada', 0, 27),
('Mineira', 'Molho de tomate, queijo mussarela, requeijão cremoso, milho e orégano', 'Salgada', 0, 28),
('Mista', 'Molho de tomate, queijo mussarela, bacon, milho, calabresa, presunto e orégano', 'Salgada', 0, 29),
('Moda da Casa', 'Molho de tomate, milho verde, tomate em rodelas, queijo mussarela, presunto, bacon, calabresa, frango desfiado, palmito e orégano', 'Salgada', 0, 30),
('Morango', 'Queijo mussarela, ganache de chocolate e morango fatiado', 'Doce', 0, 31),
('Mussarela', 'Molho de tomate, queijo mussarela, tomate em rodelas e orégano', 'Salgada', 0, 32),
('Palmito', 'Molho de tomate, queijo mussarela, rodelas de tomate, palmito, azeitona e orégano', 'Salgada', 0, 33),
('Pepperoni', 'Molho de tomate, queijo mussarela, pepperoni, azeitona roxa e orégano', 'Salgada', 0, 34),
('Portuguesa', 'Molho de tomate, queijo mussarela, presunto, ovo, cebola, tomate em rodelas, azeitona e orégano', 'Salgada', 0, 35),
('Prestígio', 'Queijo mussarela, ganache de chocolate, chocolate ao leite e coco ralado', 'Doce', 0, 36),
('Presunto', 'Molho de tomate, queijo mussarela, presunto, rodelas de tomate, cebola, azeitona e orégano', 'Salgada', 0, 37),
('Provençal', 'Molho de tomate, queijo mussarela, bacon, cebola, alho frito e orégano', 'Salgada', 0, 38),
('Romeu e Julieta', 'Queijo mussarela e goiabada', 'Doce', 0, 39),
('Rúcula', 'Molho de tomate, queijo mussarela, rúcula, tomate em rodelas e orégano', 'Salgada', 0, 40),
('Tomate Cereja', 'Molho de tomate, queijo mussarela, tomate cereja e manjericão', 'Salgada', 0, 41),
('Tropical', 'Molho de tomate, queijo mussarela, frango desfiado, milho, palmito, ovos e orégano', 'Salgada', 0, 42),
('Vegetariana', 'Molho de tomate, queijo mussarela, milho verde, pimentão, tomate em rodelas, palmito e orégano', 'Salgada', 0, 43),
('Vovó', 'Molho de tomate, queijo mussarela, frango, presunto, milho e requeijão', 'Salgada', 0, 44)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS bordas_pizza (
  id         SERIAL PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  preco      NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  disponivel BOOLEAN NOT NULL DEFAULT TRUE,
  ordem      INT     NOT NULL DEFAULT 0
);

-- INSERIR BORDAS CORRETAS
INSERT INTO bordas_pizza (nome, preco, ordem) VALUES
('Sem borda', 0.00, 1),
('Mussarela', 19.00, 2),
('Catupiry', 19.00, 3),
('Catupiry e Cheddar', 20.00, 4),
('Mussarela com bacon', 21.00, 5),
('Requeijão com bacon', 21.00, 6),
('Chocolate com amendoim', 23.00, 7)
ON CONFLICT (id) DO NOTHING;

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS bebidas (
  id         SERIAL PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  descricao  VARCHAR(200),
  categoria  VARCHAR(50) DEFAULT 'Refrigerante',
  preco      NUMERIC(10,2) NOT NULL,
  disponivel BOOLEAN NOT NULL DEFAULT TRUE,
  ordem      INT     NOT NULL DEFAULT 0
);

-- INSERIR BEBIDAS CORRETAS
INSERT INTO bebidas (nome, descricao, categoria, preco, ordem) VALUES
('Não quero bebida', 'Sem bebida', 'Nenhuma', 0.00, 1),
('Coca-Cola 2L', 'Garrafa 2 litros', 'Refrigerante', 15.00, 2),
('Coca-Cola 1L', 'Garrafa 1 litro', 'Refrigerante', 10.00, 3),
('Coca-Cola 600ml', 'Garrafa 600ml', 'Refrigerante', 8.00, 4),
('Coca-Cola Zero 600ml', 'Garrafa 600ml zero', 'Refrigerante', 8.00, 5),
('Pepsi 1L', 'Garrafa 1 litro', 'Refrigerante', 10.00, 6),
('Guaraná Antarctica', 'Garrafa 2 litros', 'Refrigerante', 10.00, 7),
('Suco de Laranja', 'Natural, 500ml', 'Suco', 12.00, 8),
('Suco de Morango', 'Natural, 500ml', 'Suco', 12.00, 9),
('Suco de Limão', 'Natural, 500ml', 'Suco', 10.00, 10),
('Suco de Maracujá', 'Natural, 500ml', 'Suco', 12.00, 11),
('Suco de Abacaxi', 'Natural, 500ml', 'Suco', 12.00, 12),
('Suco de Uva', 'Natural, 500ml', 'Suco', 14.00, 13)
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- PEDIDOS
-- ============================================

CREATE TABLE IF NOT EXISTS pedidos (
  id             SERIAL PRIMARY KEY,
  numero_pedido  VARCHAR(20)  NOT NULL UNIQUE,
  tipo           VARCHAR(20)  NOT NULL CHECK (tipo IN ('pizzaria','acaiteria')),
  mesa           VARCHAR(20),
  tipo_consumo   VARCHAR(10)  DEFAULT 'local' CHECK (tipo_consumo IN ('local','viagem')),
  observacoes    TEXT,
  status         VARCHAR(20)  NOT NULL DEFAULT 'aguardando'
                   CHECK (status IN ('aguardando','preparando','pronto','entregue','cancelado')),
  total          NUMERIC(10,2) NOT NULL DEFAULT 0.00,
  criado_em      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  atualizado_em  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Trigger para atualizar atualizado_em automaticamente
CREATE OR REPLACE FUNCTION update_atualizado_em()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_pedidos_atualizado ON pedidos;
CREATE TRIGGER trg_pedidos_atualizado
  BEFORE UPDATE ON pedidos
  FOR EACH ROW EXECUTE FUNCTION update_atualizado_em();

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS itens_pedido (
  id               SERIAL PRIMARY KEY,
  pedido_id        INT NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  tipo_item        VARCHAR(20) NOT NULL CHECK (tipo_item IN ('acai','copo_montado','pizza','bebida')),
  tamanho_acai_id  INT REFERENCES tamanhos_acai(id)  ON DELETE SET NULL,
  copo_montado_id  INT REFERENCES copos_montados(id) ON DELETE SET NULL,
  tamanho_pizza_id INT REFERENCES tamanhos_pizza(id) ON DELETE SET NULL,
  sabor_pizza_id   INT REFERENCES sabores_pizza(id)  ON DELETE SET NULL,
  borda_pizza_id   INT REFERENCES bordas_pizza(id)   ON DELETE SET NULL,
  bebida_id        INT REFERENCES bebidas(id)         ON DELETE SET NULL,
  quantidade       INT          NOT NULL DEFAULT 1,
  preco_unitario   NUMERIC(10,2) NOT NULL,
  observacoes      TEXT
);

-- ----------------------------------------

CREATE TABLE IF NOT EXISTS itens_acompanhamentos (
  id                SERIAL PRIMARY KEY,
  item_pedido_id    INT NOT NULL REFERENCES itens_pedido(id) ON DELETE CASCADE,
  acompanhamento_id INT NOT NULL REFERENCES acompanhamentos(id) ON DELETE CASCADE,
  tipo              VARCHAR(10) NOT NULL DEFAULT 'gratis' CHECK (tipo IN ('gratis','extra')),
  preco             NUMERIC(10,2) NOT NULL DEFAULT 0.00
);

-- ============================================
-- PAGAMENTOS
-- ============================================

CREATE TABLE IF NOT EXISTS pagamentos (
  id              SERIAL PRIMARY KEY,
  pedido_id       INT NOT NULL UNIQUE REFERENCES pedidos(id) ON DELETE CASCADE,
  forma           VARCHAR(10) NOT NULL CHECK (forma IN ('pix','credito','debito','dinheiro')),
  valor           NUMERIC(10,2) NOT NULL,
  precisa_troco   BOOLEAN DEFAULT FALSE,
  valor_recebido  NUMERIC(10,2) DEFAULT NULL,
  troco           NUMERIC(10,2) DEFAULT NULL,
  pago_em         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- SEQUÊNCIA DE PEDIDOS
-- ============================================

CREATE TABLE IF NOT EXISTS sequencia_pedidos (
  id            SERIAL PRIMARY KEY,
  data_ref      DATE NOT NULL UNIQUE,
  ultimo_numero INT  NOT NULL DEFAULT 0
);

-- Função para gerar número do pedido
CREATE OR REPLACE FUNCTION gerar_numero_pedido()
RETURNS VARCHAR(20) AS $$
DECLARE
  hoje DATE := CURRENT_DATE;
  sequencia INT;
  ano VARCHAR(4);
  mes VARCHAR(2);
  dia VARCHAR(2);
BEGIN
  ano := TO_CHAR(hoje, 'YYYY');
  mes := TO_CHAR(hoje, 'MM');
  dia := TO_CHAR(hoje, 'DD');
  
  INSERT INTO sequencia_pedidos (data_ref, ultimo_numero)
  VALUES (hoje, 1)
  ON CONFLICT (data_ref) DO UPDATE
  SET ultimo_numero = sequencia_pedidos.ultimo_numero + 1
  RETURNING ultimo_numero INTO sequencia;
  
  RETURN ano || mes || dia || '-' || LPAD(sequencia::TEXT, 4, '0');
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VIEWS
-- ============================================

CREATE OR REPLACE VIEW v_pedidos_completos AS
SELECT
  p.id,
  p.numero_pedido,
  p.tipo,
  p.mesa,
  p.tipo_consumo,
  p.status,
  p.total,
  p.observacoes,
  p.criado_em,
  pg.forma AS pagamento_forma,
  pg.pago_em
FROM pedidos p
LEFT JOIN pagamentos pg ON pg.pedido_id = p.id;

CREATE OR REPLACE VIEW v_relatorio_diario AS
SELECT
  p.criado_em::date AS data,
  COUNT(p.id) AS total_pedidos,
  SUM(CASE WHEN pg.forma = 'pix'      THEN pg.valor ELSE 0 END) AS total_pix,
  SUM(CASE WHEN pg.forma = 'credito'  THEN pg.valor ELSE 0 END) AS total_credito,
  SUM(CASE WHEN pg.forma = 'debito'   THEN pg.valor ELSE 0 END) AS total_debito,
  SUM(CASE WHEN pg.forma = 'dinheiro' THEN pg.valor ELSE 0 END) AS total_dinheiro,
  SUM(pg.valor) AS total_geral
FROM pedidos p
LEFT JOIN pagamentos pg ON pg.pedido_id = p.id
WHERE p.status != 'cancelado'
GROUP BY p.criado_em::date
ORDER BY data DESC;

-- ============================================
-- CONSULTAS DE VERIFICAÇÃO
-- ============================================

-- Verificar todos os dados inseridos
SELECT 'TAMANHOS AÇAÍ' as tabela, COUNT(*) as total FROM tamanhos_acai
UNION ALL
SELECT 'ACOMPANHAMENTOS', COUNT(*) FROM acompanhamentos
UNION ALL
SELECT 'COPOS MONTADOS', COUNT(*) FROM copos_montados
UNION ALL
SELECT 'TAMANHOS PIZZA', COUNT(*) FROM tamanhos_pizza
UNION ALL
SELECT 'SABORES PIZZA', COUNT(*) FROM sabores_pizza
UNION ALL
SELECT 'BORDAS', COUNT(*) FROM bordas_pizza
UNION ALL
SELECT 'BEBIDAS', COUNT(*) FROM bebidas;