const fs = require('fs');
const path = require('path');
const moment = require('moment');
const { appendMovement } = require('../services/sheetsService');

const filePath = path.join(__dirname, '../data/gastosFijos.json');

const loadGastosFijos = () => {
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
};

const saveGastosFijos = (data) => {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

const applyGastosFijos = async () => {
    const hoy = moment();
    const mesActual = hoy.format('YYYY-MM');

    const lista = loadGastosFijos();

    for (let gasto of lista) {
        if (gasto.ultimoAplicado === mesActual) continue;

        await appendMovement({
        tipo: 'gasto',
        monto: gasto.monto,
        categoria: gasto.categoria,
        nota: 'Gasto fijo automático'
        });

        gasto.ultimoAplicado = mesActual;
        console.log(`💸 Gasto fijo aplicado: ${gasto.categoria} - $${gasto.monto}`);
    }

    saveGastosFijos(lista);
};

module.exports = { applyGastosFijos };
