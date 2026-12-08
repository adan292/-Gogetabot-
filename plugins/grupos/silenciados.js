// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { tarjeta } from '../../src/ui.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['silenciados'],
  reaccion: '🔇',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'lista de silenciados',
  ejecutar: (m) => {
    const lista = grupo(m.chat).silenciados || []
    if (!lista.length) return m.reply('No hay nadie silenciado 🔊')
    return m.reply(tarjeta('Silenciados', lista.map((id) => `• ${id}`)))
  }
}
