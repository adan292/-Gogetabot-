// Zyrix Bot © Axelix09
import { entero } from '../../src/util.js'

export default {
  nombres: ['numero', 'random'],
  reaccion: '🔢',
  descripcion: 'número al azar',
  uso: 'numero 1 50',
  categoria: 'diversion',
  ejecutar: (m) => {
    let [a, b] = m.args.map((x) => parseInt(x))
    if (a === undefined || Number.isNaN(a)) [a, b] = [1, 100]
    else if (b === undefined || Number.isNaN(b)) [a, b] = [1, a]
    if (a > b) [a, b] = [b, a]
    return m.reply(`🔢 *${entero(a, b)}* (entre ${a} y ${b})`)
  }
}
