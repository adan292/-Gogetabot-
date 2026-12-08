// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

export default {
  nombres: ['link'],
  reaccion: '🔗',
  ...ADMIN,
  descripcion: 'link de invitación',
  ejecutar: async (m) => {
    const code = await g.inviteCode(m.chat)
    return m.reply(code ? `🔗 https://chat.whatsapp.com/${code}` : 'No pude obtener el link.')
  }
}
