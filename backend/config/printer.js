// backend/config/printer.js
const { ThermalPrinter, PrinterTypes, CharacterSet } = require('node-thermal-printer');
require('dotenv').config();

/**
 * Cria instância da impressora
 */
function getPrinter() {
  return new ThermalPrinter({
    type:           process.env.PRINTER_TYPE === 'star' ? PrinterTypes.STAR : PrinterTypes.EPSON,
    interface:      process.env.PRINTER_PATH || '/dev/usb/lp0',
    characterSet:   CharacterSet.PC860_PORTUGUESE,
    removeSpecialCharacters: false,
    lineCharacter:  '-',
    width:          48
  });
}

/**
 * Formata e imprime uma comanda
 * @param {Object} pedido - objeto pedido com itens
 */
async function imprimirComanda(pedido) {
  const printer = getPrinter();

  const isConnected = await printer.isPrinterConnected();
  if (!isConnected) {
    console.warn('⚠️  Impressora não encontrada em:', process.env.PRINTER_PATH);
    return false;
  }

  try {
    const linha = '='.repeat(48);
    const linhaFina = '-'.repeat(48);
    const dataHora = new Date(pedido.criado_em || Date.now());
    const dataStr = dataHora.toLocaleDateString('pt-BR');
    const horaStr = dataHora.toLocaleTimeString('pt-BR');

    printer.alignCenter();
    printer.bold(true);
    printer.setTextSize(1, 1);
    printer.println(pedido.tipo === 'pizzaria' ? 'PIZZARIA' : 'EXPLOSAO ACAI');
    printer.bold(false);
    printer.setTextNormal();
    printer.println(linha);

    printer.alignLeft();
    printer.bold(true);
    printer.println(`PEDIDO: ${pedido.numero_pedido}`);
    printer.bold(false);
    printer.println(`Data: ${dataStr}  Hora: ${horaStr}`);
    if (pedido.mesa)         printer.println(`Mesa: ${pedido.mesa}`);
    if (pedido.tipo_consumo) printer.println(`Consumo: ${pedido.tipo_consumo === 'local' ? 'No local' : 'Para viagem'}`);
    printer.println(linha);

    // Itens
    printer.println('ITENS:');
    printer.println(linhaFina);

    if (pedido.itens && pedido.itens.length > 0) {
      for (const item of pedido.itens) {
        printer.bold(true);
        printer.println(`${item.quantidade}x ${item.descricao}`);
        printer.bold(false);

        if (item.detalhes && item.detalhes.length > 0) {
          for (const detalhe of item.detalhes) {
            printer.println(`   + ${detalhe}`);
          }
        }
        if (item.observacoes) {
          printer.println(`   OBS: ${item.observacoes}`);
        }

        const precoStr = `R$ ${(item.preco_unitario * item.quantidade).toFixed(2).replace('.', ',')}`;
        printer.alignRight();
        printer.println(precoStr);
        printer.alignLeft();
        printer.println(linhaFina);
      }
    }

    printer.println('');
    printer.bold(true);
    const totalStr = `TOTAL: R$ ${Number(pedido.total).toFixed(2).replace('.', ',')}`;
    printer.alignRight();
    printer.println(totalStr);
    printer.alignLeft();
    printer.bold(false);
    printer.println(linha);

    if (pedido.observacoes) {
      printer.println(`OBS GERAL: ${pedido.observacoes}`);
      printer.println(linhaFina);
    }

    printer.println('');
    printer.alignCenter();
    printer.println('Obrigado pela preferencia!');
    printer.println('');
    printer.cut();

    await printer.execute();
    console.log(`✅ Comanda ${pedido.numero_pedido} impressa`);
    return true;
  } catch (err) {
    console.error('❌ Erro ao imprimir:', err.message);
    return false;
  }
}

module.exports = { imprimirComanda };
