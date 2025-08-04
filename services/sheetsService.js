const { GoogleSpreadsheet } = require('google-spreadsheet');
require('dotenv').config();

const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID);

const auth = async () => {
  await doc.useServiceAccountAuth({
    client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
  });

  await doc.loadInfo();
};

const appendMovement = async ({ tipo, monto, categoria, nota }) => {
  await auth();
  const sheet = doc.sheetsByIndex[0];

  await sheet.addRow({
    Fecha: new Date().toLocaleDateString('es-AR'),
    Tipo: tipo,
    Monto: monto,
    Categoria: categoria,
    Nota: nota,
  });
};

module.exports = { appendMovement };
