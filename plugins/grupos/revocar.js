// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

export default {
  nombres: ['revocar'],
  reaccion: '🔄',
  ...ADMIN,
  descripcion: 'renueva el link de invitación',
  ejecutar: async (m) => {
    const code = await g.revokeInvite(m.chat)
    return m.reply(code ? `♻️ Link nuevo: https://chat.whatsapp.com/${code}` : 'No pude renovar el link.')
  }
}
