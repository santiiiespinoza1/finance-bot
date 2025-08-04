const gasto = require('../commands/gasto');
const ingreso = require('../commands/ingreso');
const balance = require('../commands/balance');
const resumen = require('../commands/resumen');
const detalle = require('../commands/detalle');
const gastofijo = require('../commands/gastofijo');

const handleFinanceMessage = async (message) => {
    const text = message.body.trim();
    const [cmd] = text.split(' ');

    switch (cmd) {
        case '.gasto':
            await gasto(message);
            break;
        case '.ingreso':
            await ingreso(message);
            break;
        case '.balance':
            await balance(message);
            break;
        case '.resumen':
            await resumen(message);
            break;
        case '.detalle':
            await detalle(message);
            break;
        case '.gastofijo':
            await gastofijo(message);
            break;
        default:
            await message.reply('❌ Comando no reconocido.');
    }
};

module.exports = { handleFinanceMessage };
