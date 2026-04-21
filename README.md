# Sistema de Autoatendimento — Pizzaria & Açaiteria

Sistema completo de autoatendimento com tablet para clientes e painel administrativo em tempo real.

---

## Estrutura do Projeto

```
sistema-autoatendimento/
├── banco.sql                     ← Script SQL completo
├── backend/
│   ├── server.js                 ← Servidor Node.js principal
│   ├── package.json
│   ├── .env.example              ← Copiar para .env e configurar
│   ├── config/
│   │   ├── database.js           ← Conexão MySQL
│   │   └── printer.js            ← Serviço de impressão
│   └── routes/
│       ├── acai.js               ← API Açaiteria
│       ├── pizza.js              ← API Pizzaria
│       └── pedidos.js            ← API Pedidos / Pagamentos / Relatórios
└── frontend/
    ├── tablet/
    │   └── index.html            ← Interface do cliente (tablet)
    └── admin/
        └── index.html            ← Painel administrativo
```

---

## Pré-requisitos

- **Node.js** v18 ou superior
- **MySQL** 8.0 ou superior
- **Impressora térmica USB** (Epson ou Star — padrão ESC/POS)

---

## Passo a Passo de Instalação

### 1. Banco de Dados

Acesse o MySQL e execute o script:

```bash
mysql -u root -p < banco.sql
```

Ou pelo MySQL Workbench: File → Open SQL Script → Execute.

---

### 2. Backend

```bash
cd backend
npm install
```

Crie o arquivo `.env` (copie do exemplo):

```bash
cp .env.example .env
```

Edite `.env` com seus dados:

```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=sistema_autoatendimento

# Impressora
# Linux USB:   /dev/usb/lp0
# Windows USB: \\.\USB001  ou  COM3
PRINTER_PATH=/dev/usb/lp0
PRINTER_TYPE=epson
```

Inicie o servidor:

```bash
node server.js
# ou em desenvolvimento:
npx nodemon server.js
```

---

### 3. Acesso

| Interface         | URL                              |
|-------------------|----------------------------------|
| Tablet (cliente)  | http://localhost:3000/tablet     |
| Admin (caixa/cozinha) | http://localhost:3000/admin  |

Para acessar de outros dispositivos na mesma rede:
- Descubra o IP do computador (ex: `192.168.1.10`)
- Tablet acessa: `http://192.168.1.10:3000/tablet`
- Admin acessa: `http://192.168.1.10:3000/admin`

---

## Configuração da Impressora Térmica

### Linux

```bash
# Verificar se impressora está conectada
ls /dev/usb/

# Dar permissão de acesso
sudo chmod 666 /dev/usb/lp0

# Ou adicionar o usuário ao grupo lp
sudo usermod -a -G lp $USER
```

### Windows

No `.env`, use:
```
PRINTER_PATH=\\.\USB001
```
Ou descubra a porta COM nas configurações de dispositivos.

### Testar impressora

```bash
echo "Teste de impressao" > /dev/usb/lp0
```

---

## Funcionalidades

### Tablet (Cliente)
- Escolha entre Pizzaria e Açaiteria
- Açaiteria: tamanho, copos montados, acompanhamentos gratuitos (por tamanho), adicionais extras (máx. 3)
- Pizzaria: tamanho (cards visuais circulares), sabor, borda, bebidas
- Tipo de consumo (no local / para viagem)
- Carrinho com resumo e remoção de itens
- Envio automático via WebSocket

### Painel Admin
- Pedidos em tempo real (Socket.io)
- Notificação sonora + visual ao receber pedido
- Filtros: Todos / Pizzaria / Açaiteria / Aguardando
- Registro de pagamento: Pix, Crédito, Débito, Dinheiro (com troco)
- Impressão automática ao receber pedido
- Reimprimir comanda
- Relatório diário por forma de pagamento
- Histórico de dias anteriores

### API REST
- `GET  /api/acai/tamanhos`
- `GET  /api/acai/copos-montados`
- `GET  /api/acai/acompanhamentos`
- `GET  /api/pizza/tamanhos`
- `GET  /api/pizza/sabores`
- `GET  /api/pizza/bordas`
- `GET  /api/pizza/bebidas`
- `POST /api/pedidos`
- `GET  /api/pedidos`
- `GET  /api/pedidos/:id`
- `PATCH /api/pedidos/:id/status`
- `POST /api/pedidos/:id/pagamento`
- `POST /api/pedidos/:id/reimprimir`
- `GET  /api/pedidos/relatorio/dia?data=YYYY-MM-DD`
- `GET  /api/pedidos/historico/datas`

---

## Editar Cardápio

Todos os dados vêm do banco de dados. Para editar:

- **Tamanhos do açaí / preços**: tabela `tamanhos_acai`
- **Copos montados**: tabela `copos_montados`
- **Acompanhamentos**: tabela `acompanhamentos`
- **Tamanhos da pizza**: tabela `tamanhos_pizza`
- **Sabores**: tabela `sabores_pizza`
- **Bordas**: tabela `bordas_pizza`
- **Bebidas**: tabela `bebidas`

Para desativar um item sem excluir, mude `ativo` ou `disponivel` para `0`.

---

## Executar como Serviço (Linux — PM2)

```bash
npm install -g pm2
cd backend
pm2 start server.js --name autoatendimento
pm2 save
pm2 startup
```

---

## Tecnologias

- **Backend**: Node.js, Express, Socket.io, MySQL2
- **Frontend**: HTML5, CSS3, JavaScript puro (sem frameworks)
- **Banco**: MySQL 8
- **Impressão**: node-thermal-printer (ESC/POS)
