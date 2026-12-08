// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['salir'],
  reaccion: '🚪',
  ...OWNER,
  soloGrupo: true,
  descripcion: 'el bot sale del grupo',
  ejecutar: async (m) => {
    await m.reply('👋 Chau, me voy del grupo.')
    await sock.groups.leave(m.chat)
  }
}
