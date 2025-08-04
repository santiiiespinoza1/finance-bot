require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const { handleFinanceMessage } = require('./controllers/financeController');
const  { applyGastosFijos } = require('./utils/applyGastosFijos');
const { procesarAudioYTranscribir } = require('./utils/procesarAudio');
const fs = require('fs');

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: { headless: true }
});

client.on('ready', async() => {
    console.log('✅ Asistente financiero listo.');
    await applyGastosFijos();
});

client.on('qr', (qr) => {
    const qrcode = require('qrcode-terminal');
    qrcode.generate(qr, { small: true });
});

client.on('message', async message => {
    console.log('📥 Tipo de mensaje recibido:', message.type);
    if (message.hasMedia && (message.type === 'audio' || message.type === 'ptt')) {
        const media = await message.downloadMedia();
      
        // Guardamos el audio como .ogg
        fs.writeFileSync('audios/audio.ogg', Buffer.from(media.data, 'base64'));
      
        // Procesamos y transcribimos
        const texto = await procesarAudioYTranscribir();
      
        if (texto) {
          // Simulamos que el audio fue un mensaje de texto
          client.sendMessage(message.from, `🧾 Transcripción:\n${texto}`);
          // Y podés pasarlo por tu lógica de procesamiento de comandos
          // await procesarTextoComoComando(texto, msg);
        } else {
          client.sendMessage(message.from, '⚠️ No pude entender el audio');
        }
    }
    await handleFinanceMessage(message);
});

client.initialize();
