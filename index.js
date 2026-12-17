import {
  makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion
} from '@whiskeysockets/baileys';
import pino from 'pino';
import readline from 'readline';

// Configuración de Gogeta-bot
const BOT_NAME = 'Gogeta-bot';
const PREFIX = '#';
const OWNER_NUMBER = '584120299482'; // Sin el símbolo +

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (text) => new Promise((resolve) => rl.question(text, resolve));

async function startGogetaBot() {
  const { state, saveCreds } = await useMultiFileAuthState('sesion_gogeta');
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false, // Desactivado para usar código de 8 dígitos
    auth: state,
    browser: ['Ubuntu', 'Chrome', '20.0.04']
  });

  // Solicitar código de vinculación de 8 dígitos si no hay sesión guardada
  if (!sock.authState.creds.registered) {
    console.log(`\n🔥 === VINCULACIÓN DE ${BOT_NAME.toUpperCase()} === 🔥`);
    const phoneNumber = await question('📲 Ingresa el número de WhatsApp del bot (ej. 584121234567): ');
    const cleanNumber = phoneNumber.replace(/[^0-9]/g, '');

    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(cleanNumber);
        console.log(`\n🔑 TU CÓDIGO DE VINCULACIÓN ES: ${code}\n`);
        console.log('👉 Ve a WhatsApp > Dispositivos vinculados > Vincular con el número de teléfono e ingresa el código.\n');
      } catch (err) {
        console.error('❌ Error al generar el código:', err);
      }
    }, 3000);
  }

  sock.ev.on('creds.update', saveCreds);

  // Control de conexión
  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect } = update;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log('⚠️ Conexión cerrada. Reconectando...', shouldReconnect);
      if (shouldReconnect) startGogetaBot();
    } else if (connection === 'open') {
      console.log(`\n⚡ ¡${BOT_NAME} está en línea y listo para el combate! ⚡\n`);
    }
  });

  // Manejador de mensajes y comandos
  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const sender = msg.key.participant || from;
    const isOwner = sender.includes(OWNER_NUMBER);

    // Extraer texto del mensaje
    const body =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      msg.message.videoMessage?.caption ||
      '';

    if (!body.startsWith(PREFIX)) return;

    const args = body.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    switch (command) {
      case 'menu':
        const menuText = `
╭━━━〔 ⚡ *${BOT_NAME}* ⚡ 〕━━━╮
┃ 👋 ¡Hola! Soy la fusión definitiva.
┃ 🔹 *Prefijo:* ${PREFIX}
┃ 👑 *Creador:* Adán
╰━━━━━━━━━━━━━━━━━━━━━━╯

╭━━〔 🔥 *COMANDOS* 〕━━╮
┃ ❯ *${PREFIX}menu* - Muestra este menú
┃ ❯ *${PREFIX}ping* - Velocidad del bot
┃ ❯ *${PREFIX}ki* - Mide tu nivel de pelea
┃ ❯ *${PREFIX}fusion* - Prueba la danza Metamoru
┃ ❯ *${PREFIX}owner* - Contacto del creador
╰━━━━━━━━━━━━━━━━━━━━━━╯`.trim();

        await sock.sendMessage(from, { text: menuText }, { quoted: msg });
        break;

      case 'ping':
        const start = Date.now();
        await sock.sendMessage(from, { text: '⚡ Calculando velocidad...' }, { quoted: msg });
        const latency = Date.now() - start;
        await sock.sendMessage(from, { text: `🚀 *Pong!* Velocidad de respuesta: *${latency}ms*` }, { quoted: msg });
        break;

      case 'ki':
        const poder = Math.floor(Math.random() * 1000000) + 5000;
        await sock.sendMessage(from, { text: `🔥 Tu nivel de Ki actual es de *${poder.toLocaleString()}* unidades.` }, { quoted: msg });
        break;

      case 'fusion':
        await sock.sendMessage(from, { text: '👉 ¡Fuuuu... Sión... ¡HAAAA! 💥\n¡Ha nacido *Gogeta*!' }, { quoted: msg });
        break;

      case 'owner':
        await sock.sendMessage(from, { text: `👑 *Owner de ${BOT_NAME}:* wa.me/${OWNER_NUMBER}` }, { quoted: msg });
        break;

      case 'restart':
        if (!isOwner) return await sock.sendMessage(from, { text: '❌ Este comando es solo para el Owner.' }, { quoted: msg });
        await sock.sendMessage(from, { text: '🔄 Reiniciando sistema de Gogeta-bot...' }, { quoted: msg });
        process.exit(0);
        break;
    }
  });
}

startGogetaBot();
