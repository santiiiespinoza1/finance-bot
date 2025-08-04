const fs = require('fs');
const path = require('path');
const { appendMovement } = require('../services/sheetsService');
const { formatCurrency } = require('../utils/formatHelper');
const moment = require('moment');

const filePath = path.join(__dirname, '../data/gastosFijos.json');

const loadGastosFijos = () => {
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const saveGastosFijos = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

module.exports = async function gastofijo(message) {
    const args = message.body.trim().split(' ').slice(1);

    if (args[0] === 'lista') {
        const lista = loadGastosFijos();
        if (lista.length === 0) {
        return await message.reply('📭 No tenés gastos fijos registrados.');
        }

        const listado = lista
        .map(g => `• ${g.categoria}: ${formatCurrency(g.monto)}`)
        .join('\n');

        return await message.reply(`📌 *Gastos fijos registrados:*\n${listado}`);
    }

    if (args[0] === 'eliminar') {
        const categoria = args[1]?.toLowerCase();
        if (!categoria) return await message.reply('❌ Debés especificar la categoría a eliminar.');
      
        const lista = loadGastosFijos();
        const nuevaLista = lista.filter(g => g.categoria !== categoria);
      
        if (lista.length === nuevaLista.length) {
          return await message.reply(`❌ No se encontró un gasto fijo con categoría "${categoria}".`);
        }
      
        // Eliminar la fila más reciente que coincida en la Sheet
        const doc = new (require('google-spreadsheet')).GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
        await doc.useServiceAccountAuth({
          client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
          private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        });
        await doc.loadInfo();
        const sheet = doc.sheetsByIndex[0];
        const rows = await sheet.getRows();
      
        // Buscamos la última fila que coincida con categoría y tipo=gasto
        const filaAEliminar = [...rows]
          .reverse()
          .find(row =>
            row['Tipo'] === 'gasto' &&
            (row['Categoria'] || '').toLowerCase() === categoria &&
            (
              (row['Nota'] || '').toLowerCase().includes('gasto fijo')
            )
          );
      
        if (filaAEliminar) {
          await filaAEliminar.delete();
          console.log(`🗑️ Fila de gasto fijo "${categoria}" eliminada de Google Sheets.`);
        }
      
        saveGastosFijos(nuevaLista);
      
        return await message.reply(
          `🗑️ Gasto fijo "${categoria}" eliminado.\n` +
          (filaAEliminar
            ? `🧾 También se eliminó el último registro en Google Sheets.`
            : `⚠️ No se encontró ninguna fila coincidente en la hoja para eliminar.`)
        );
    }
      

    // Agregar nuevo gasto fijo y registrar el gasto inmediatamente
    const monto = parseFloat(args[0]);
    const categoria = args[1]?.toLowerCase();
    if (isNaN(monto) || !categoria) {
        return await message.reply('❌ Uso inválido. Ej: `.gastofijo 7000 alquiler`');
    }

    const lista = loadGastosFijos();
    const existente = lista.find(g => g.categoria === categoria);

    if (existente) {
        return await message.reply(`⚠️ Ya existe un gasto fijo con categoría "${categoria}". Usá ".gastofijo eliminar ${categoria}" para cambiarlo.`);
    }

    // Guardar en la hoja ahora mismo
    await appendMovement({
        tipo: 'gasto',
        monto,
        categoria,
        nota: 'Gasto fijo agregado manualmente'
    });

    lista.push({
        monto,
        categoria,
        ultimoAplicado: moment().format('YYYY-MM') // marca este mes como ya aplicado
    });

    saveGastosFijos(lista);
    await message.reply(`✅ Gasto fijo de ${formatCurrency(monto)} en "${categoria}" guardado y registrado.`);

};
