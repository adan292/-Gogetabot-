// Zyrix Bot © Axelix09
import { cambiar } from '../../src/settings.js'
import { negrita } from '../../src/ui.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['setwarns'],
  reaccion: '⚠️',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'advertencias para expulsar',
  uso: 'setwarns 3',
  ejecutar: (m) => {
    const n = parseInt(m.args[0])
    if (!Number.isInteger(n) || n < 1 || n > 10) return m.reply('Uso: setwarns 3 _(entre 1 y 10)_')
    cambiar(m.chat, 'maxWarns', n)
    return m.reply(`✅ Ahora se expulsa al llegar a ${negrita(n)} advertencias.`)
  }
}
