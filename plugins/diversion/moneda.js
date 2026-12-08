// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'

export default {
  nombres: ['moneda'],
  reaccion: '🪙',
  descripcion: 'cara o cruz',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`🪙 ${azar(['*Cara*', '*Cruz*'])}`)
}
