// Zyrix Bot © Axelix09
import { ajustes } from '../../src/global.js'
import { tarjeta } from '../../src/ui.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['desactivados'],
  reaccion: '⛔',
  ...OWNER,
  descripcion: 'comandos apagados por el dueño',
  ejecutar: (m) => {
    if (!ajustes.off.length) return m.reply('No hay comandos apagados 🙂')
    return m.reply(tarjeta('Comandos apagados', ajustes.off.map((id) => `• ${id}`)))
  }
}
