const { GoogleSpreadsheet } = require('google-spreadsheet');
const { formatCurrency } = require('../utils/formatHelper');
const { isSameWeek, isSameMonth } = require('../utils/dateHelper');
require('dotenv').config();

module.exports = async function resumen(message) {
    const args = message.body.split(' ');
    const periodo = args[1] || 'mes';

    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
    await doc.useServiceAccountAuth({
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();

    const ahora = new Date();

    const ingresosPorCategoria = {};
    const gastosPorCategoria = {};
    let ingresos = 0;
    let gastos = 0;

    for (let row of rows) {
        const fecha = row['Fecha'];
        const tipo = row['Tipo'];
        const monto = parseFloat(row['Monto']);
        const categoria = row['Categoria'] || 'otros';

        const dentroDelPeriodo =
        (periodo === 'mes' && isSameMonth(fecha, ahora)) ||
        (periodo === 'semana' && isSameWeek(fecha, ahora));

        if (!dentroDelPeriodo) continue;

        if (tipo === 'ingreso') {
        ingresos += monto;
        ingresosPorCategoria[categoria] = (ingresosPorCategoria[categoria] || 0) + monto;
        }

        if (tipo === 'gasto') {
        gastos += monto;
        gastosPorCategoria[categoria] = (gastosPorCategoria[categoria] || 0) + monto;
        }
    }

    const balance = ingresos - gastos;

    const resumenStr = [
        `📊 *Resumen ${periodo === 'semana' ? 'semanal' : 'mensual'}:*`,
        '',
        '✅ *Ingresos:*',
        Object.entries(ingresosPorCategoria)
        .map(([cat, monto]) => `• ${cat}: ${formatCurrency(monto)}`)
        .join('\n') || '• Sin ingresos registrados.',
        '',
        '💸 *Gastos:*',
        Object.entries(gastosPorCategoria)
        .map(([cat, monto]) => `• ${cat}: ${formatCurrency(monto)}`)
        .join('\n') || '• Sin gastos registrados.',
        '',
        `💰 *Balance:* ${formatCurrency(balance)}`
    ].join('\n');

    await message.reply(resumenStr);
};
