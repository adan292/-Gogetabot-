// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['encuesta'],
  reaccion: '📊',
  descripcion: 'crea una encuesta (hasta 12 opciones)',
  uso: 'encuesta ¿Pizza? | Sí | No',
  categoria: 'utilidad',
  ejecutar: async (m) => {
    const [pregunta, ...opciones] = m.argText.split('|').map((s) => s.trim()).filter(Boolean)
    if (!pregunta || opciones.length < 2) return m.reply('Uso: encuesta ¿Pizza? | Sí | No')
    if (opciones.length > 12) return m.reply('Máximo 12 opciones.')
    await bot.sock.sendPoll(m.chat, { text: pregunta, options: opciones })
  }
}
