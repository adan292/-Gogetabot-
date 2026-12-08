// Zyrix Bot © Axelix09
import { mono } from '../../src/ui.js'

export default {
  nombres: ['id'],
  reaccion: '🆔',
  descripcion: 'muestra los IDs',
  categoria: 'utilidad',
  ejecutar: (m) => m.reply(mono(`Chat: ${m.chat}\nVos:  ${m.sender}`))
}
