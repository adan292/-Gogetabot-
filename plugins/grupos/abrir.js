// Zyrix Bot © Axelix09
import { cambiar } from '../../src/settings.js'
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

export default {
  nombres: ['abrir'],
  reaccion: '🔓',
  ...ADMIN,
  descripcion: 'todos pueden hablar',
  ejecutar: async (m) => {
    await g.everyoneTalks(m.chat)
    cambiar(m.chat, 'reabrir', undefined)
    await m.reply('🔓 Grupo abierto: todos pueden hablar.')
  }
}
