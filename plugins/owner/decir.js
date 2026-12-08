// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['decir'],
  reaccion: '💬',
  ...OWNER,
  descripcion: 'el bot dice un texto',
  uso: 'decir texto',
  ejecutar: async (m) => {
    const texto = m.argText || m.getQuoted?.()?.text
    if (!texto) return m.reply('Uso: decir texto (o respondé a un mensaje)')
    await sock.sendText(m.chat, texto)
  }
}
