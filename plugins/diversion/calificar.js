// Zyrix Bot © Axelix09
import { entero } from '../../src/util.js'
import { negrita, cursiva } from '../../src/ui.js'

export default {
  nombres: ['calificar', 'rate'],
  reaccion: '⭐',
  descripcion: 'califica lo que quieras del 0 al 10',
  uso: 'calificar algo',
  categoria: 'diversion',
  ejecutar: (m) => {
    const t = m.argText || m.getQuoted?.()?.text
    if (!t) return m.reply('Uso: calificar mi nuevo peinado')
    return m.reply(`⭐ ${cursiva(t.slice(0, 80))}\nLe pongo un ${negrita(`${entero(0, 10)}/10`)}`)
  }
}
