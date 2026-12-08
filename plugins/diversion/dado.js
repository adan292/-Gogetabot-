// Zyrix Bot © Axelix09
import { entero } from '../../src/util.js'

export default {
  nombres: ['dado'],
  reaccion: '🎲',
  descripcion: 'tira un dado',
  uso: 'dado 20',
  categoria: 'diversion',
  ejecutar: (m) => {
    const caras = Math.min(Math.max(parseInt(m.args[0]) || 6, 2), 1000)
    return m.reply(`🎲 Salió *${entero(1, caras)}* (d${caras})`)
  }
}
