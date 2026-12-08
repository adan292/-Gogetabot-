// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { tarjeta } from '../../src/ui.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['baneados'],
  reaccion: '🚫',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'lista de baneados',
  ejecutar: (m) => {
    const lista = grupo(m.chat).baneados || []
    if (!lista.length) return m.reply('No hay baneados 🙂')
    return m.reply(tarjeta(`Baneados (${lista.length})`, lista.slice(0, 30).map((b) => `• ${b.ids[0]}`)))
  }
}
