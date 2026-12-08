// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { ADMIN } from './_moderacion.js'

export default {
  nombres: ['eliminar', 'borrar'],
  reaccion: '🗑️',
  ...ADMIN,
  descripcion: 'borra el mensaje al que respondés',
  ejecutar: async (m) => {
    if (!m.quoted) return m.reply('Respondé al mensaje que querés borrar.')
    await sock.sendDelete(m.chat, m.quoted.key)
  }
}
