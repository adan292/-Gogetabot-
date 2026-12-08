// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { tarjeta, cursiva } from '../../src/ui.js'
import { SOLO_GRUPO } from './_gestion.js'

export default {
  nombres: ['notas'],
  reaccion: '📝',
  ...SOLO_GRUPO,
  descripcion: 'lista las notas del grupo',
  ejecutar: (m) => {
    const nombres = Object.keys(grupo(m.chat).notas || {})
    if (!nombres.length) return m.reply('Este grupo todavía no tiene notas. Los admins pueden crearlas con addnota.')
    return m.reply(`${tarjeta('Notas del grupo', nombres.map((n) => `• ${n}`))}\n${cursiva('Mirá una con: nota nombre')}`)
  }
}
