const { GoogleSpreadsheet } = require('google-spreadsheet');
const { formatCurrency } = require('../utils/formatHelper');
const moment = require('moment');
require('dotenv').config();

module.exports = async function detalle(message) {
    const args = message.body.trim().split(' ');
    const categoriaBuscada = args[1] ? args[1].toLowerCase() : null;

    if (!categoriaBuscada) {
        return await message.reply('❌ Debés indicar una categoría. Ej: `.detalle comida`');
    }

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
    await doc.useServiceAccountAuth({
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();

    const inicioMes = moment().startOf('month');
    const hoy = moment();

    const movimientos = [];
    let total = 0;

    for (let row of rows) {
        const fechaRaw = row['Fecha'];
        const tipo = row['Tipo'];
        const categoria = (row['Categoria'] || 'otros').toLowerCase();
        const nota = row['Nota'] || '';
        const monto = parseFloat(row['Monto']);

        const fecha = moment(fechaRaw, 'DD/MM/YYYY');
        if (!fecha.isValid()) continue;

        const enRango = fecha.isSameOrAfter(inicioMes) && fecha.isSameOrBefore(hoy);
        if (!enRango) continue;

        if (categoria !== categoriaBuscada || tipo !== 'gasto') continue;

        movimientos.push({ fecha, monto, nota });
        total += monto;
    }

    if (movimientos.length === 0) {
        return await message.reply(`🔎 No se encontraron gastos de *${categoriaBuscada}* este mes.`);
    }

    const listado = movimientos
        .sort((a, b) => a.fecha - b.fecha)
        .map(m =>
        `• ${m.fecha.format('DD/MM')} - ${formatCurrency(m.monto)} - ${m.nota}`
        )
        .join('\n');

    const respuesta = [
        `📋 Detalle de *${categoriaBuscada}* este mes:\n`,
        listado,
        `\n💸 Total: ${formatCurrency(total)}`
    ].join('\n');

    await message.reply(respuesta);
};
