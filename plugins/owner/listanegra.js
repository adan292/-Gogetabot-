// Zyrix Bot © Axelix09
import { ajustes } from '../../src/global.js'
import { tarjeta } from '../../src/ui.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['listanegra'],
  reaccion: '📋',
  ...OWNER,
  descripcion: 'usuarios bloqueados del bot',
  ejecutar: (m) => {
    if (!ajustes.negros.length) return m.reply('La lista negra está vacía 🙂')
    return m.reply(tarjeta(`Lista negra (${ajustes.negros.length})`, ajustes.negros.slice(0, 40).map((id) => `• ${id}`)))
  }
}
