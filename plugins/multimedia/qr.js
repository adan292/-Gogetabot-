// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['qr'],
  reaccion: '🔳',
  descripcion: 'genera un código QR',
  uso: 'qr texto',
  categoria: 'multimedia',
  espera: 8,
  ejecutar: async (m) => {
    const texto = m.argText || m.getQuoted?.()?.text
    if (!texto) return m.reply('Uso: qr https://ejemplo.com')
    if (texto.length > 500) return m.reply('Es muy largo, máximo 500 caracteres.')
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=12&data=${encodeURIComponent(texto)}`
    await bot.sock.sendImage(m.chat, { url }, { caption: '🔳 Tu QR', quoted: m.event }).catch(() => m.reply('No pude generar el QR ahora.'))
  }
}
