// backend/config/database.js
const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Testa conexão ao iniciar
pool.connect()
  .then(client => {
    console.log('✅ PostgreSQL conectado com sucesso');
    client.release();
  })
  .catch(err => {
    console.error('❌ Erro ao conectar ao PostgreSQL:', err.message);
  });

// Converte placeholders MySQL (?) para PostgreSQL ($1, $2, ...)
// e adapta sintaxes específicas do MySQL
function convertQuery(sql, params) {
  let converted = sql;

  // ON DUPLICATE KEY UPDATE especial de sequencia_pedidos
  if (/ON DUPLICATE KEY UPDATE ultimo_numero/i.test(converted)) {
    let idx = 0;
    converted = converted
      .replace(/ON DUPLICATE KEY UPDATE ultimo_numero = ultimo_numero \+ 1/i,
        'ON CONFLICT (data_ref) DO UPDATE SET ultimo_numero = sequencia_pedidos.ultimo_numero + 1')
      .replace(/\?/g, () => `$${++idx}`);
    return { sql: converted, params };
  }

  // ON DUPLICATE KEY UPDATE genérico (pagamentos)
  converted = converted.replace(
    /ON DUPLICATE KEY UPDATE([\s\S]+?)(?=\s*$)/gi,
    (match, setClause) => {
      const updates = setClause.split(',').map(s => s.trim()).map(s =>
        s.replace(/(\w+)\s*=\s*VALUES\((\w+)\)/gi, '$1=EXCLUDED.$2')
      );
      return `ON CONFLICT (pedido_id) DO UPDATE SET ${updates.join(', ')}`;
    }
  );

  // CURDATE() → CURRENT_DATE
  converted = converted.replace(/CURDATE\(\)/gi, 'CURRENT_DATE');

  // DATE(col) → col::date
  converted = converted.replace(/DATE\(([^)]+)\)/g, '$1::date');

  // Troca ? por $N
  let idx = 0;
  converted = converted.replace(/\?/g, () => `$${++idx}`);

  return { sql: converted, params };
}

const db = {
  async query(sql, params = []) {
    const q = convertQuery(sql, params);
    const result = await pool.query(q.sql, q.params);
    return [result.rows];
  },

  async getConnection() {
    const client = await pool.connect();
    return {
      async beginTransaction() { await client.query('BEGIN'); },
      async query(sql, params = []) {
        const q = convertQuery(sql, params);
        const result = await client.query(q.sql, q.params);
        return [result.rows];
      },
      async commit()   { await client.query('COMMIT'); },
      async rollback() { await client.query('ROLLBACK'); },
      release()        { client.release(); }
    };
  }
};

module.exports = db;
