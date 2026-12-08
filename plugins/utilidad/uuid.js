// Zyrix Bot © Axelix09
import { randomUUID } from 'node:crypto'
import { mono } from '../../src/ui.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['uuid'],
  reaccion: '🔑',
  ...CAT,
  descripcion: 'genera un identificador único',
  ejecutar: (m) => m.reply(`🆔 ${mono(randomUUID())}`)
}
