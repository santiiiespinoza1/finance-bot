const { GoogleSpreadsheet } = require('google-spreadsheet');
const { formatCurrency } = require('../utils/formatHelper');
require('dotenv').config();

module.exports = async function balance(message) {
    const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);
    await doc.useServiceAccountAuth({
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    });
    await doc.loadInfo();
    const sheet = doc.sheetsByIndex[0];
    const rows = await sheet.getRows();

    let ingresos = 0;
    let gastos = 0;

    for (let row of rows) {
        const monto = parseFloat(row['Monto']);
        if (row['Tipo'] === 'ingreso') ingresos += monto;
        if (row['Tipo'] === 'gasto') gastos += monto;
    }

    const balance = ingresos - gastos;

    await message.reply(
        `💸 *Balance actual:*\n` +
        `Ingresos: ${formatCurrency(ingresos)}\n` +
        `Gastos: ${formatCurrency(gastos)}\n` +
        `---------------------\n` +
        `💰 Balance: *${formatCurrency(balance)}*`
    );
};
