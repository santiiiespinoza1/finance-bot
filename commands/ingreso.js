const { appendMovement } = require('../services/sheetsService');

module.exports = async function ingreso(message) {
    const args = message.body.split(' ').slice(1);
    const monto = parseFloat(args[0]);
    const categoria = args[1] || 'otros';
    const nota = args.slice(2).join(' ') || '';

    if (isNaN(monto)) {
        return await message.reply('❌ El monto no es válido.');
    }

    await appendMovement({
        tipo: 'ingreso',
        monto,
        categoria,
        nota
    });

    await message.reply(`✅ Ingreso de $${monto} en "${categoria}" registrado.`);
};
