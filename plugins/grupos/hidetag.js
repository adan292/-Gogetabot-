// Zyrix Bot © Axelix09
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['hidetag', 'avisar'],
  reaccion: '📢',
  ...SOLO_ADMIN,
  descripcion: 'avisa a todos sin mostrar menciones',
  uso: 'hidetag mensaje',
  ejecutar: async (m) => {
    const texto = m.argText || m.getQuoted()?.text
    if (!texto) return m.reply('Uso: hidetag mensaje (o respondé a un mensaje)')
    const meta = await m.group()
    await m.say(texto, { mentions: meta.participants.map((p) => p.id) })
  }
}
