const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const AUDIO_DIR = path.join(ROOT, 'audios');
const SCRIPT_PATH = path.join(ROOT, 'scripts', 'transcribir-manual.sh');

const oggPath = path.join(AUDIO_DIR, 'audio.ogg');
const wavPath = path.join(AUDIO_DIR, 'audio.wav');
const salidaTxtPath = path.join(AUDIO_DIR, 'salida.txt');

// Convierte OGG a WAV (necesita ffmpeg instalado)
function convertirOggAWav() {
  try {
    execSync(`ffmpeg -y -i "${oggPath}" -ar 16000 -ac 1 "${wavPath}"`, { stdio: 'ignore' });
    console.log('🎧 Conversión a WAV completada');
  } catch (err) {
    console.error('❌ Error al convertir OGG a WAV:', err.message);
  }
}

// Ejecuta el script de transcripción
function transcribirConWhisper() {
  try {
    execSync(`bash "${SCRIPT_PATH}"`, { stdio: 'ignore' });
    console.log('🧠 Transcripción ejecutada');
  } catch (err) {
    console.error('❌ Error al ejecutar Whisper:', err.message);
  }
}

// Lee la transcripción generada
function leerTranscripcion() {
  try {
    const contenido = fs.readFileSync(salidaTxtPath, 'utf8').trim();
    console.log('📝 Texto transcripto:', contenido);
    return contenido;
  } catch (err) {
    console.error('❌ Error al leer salida.txt:', err.message);
    return null;
  }
}

// Función principal exportable
async function procesarAudioYTranscribir() {
  convertirOggAWav();
  transcribirConWhisper();
  return leerTranscripcion();
}

module.exports = {
  procesarAudioYTranscribir,
};
