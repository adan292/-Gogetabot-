// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['setestado'],
  reaccion: '🌐',
  ...OWNER,
  descripcion: 'cambia el estado del bot',
  uso: 'setestado texto',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: setestado texto')
    await sock.updateProfileStatus(m.argText)
    return m.reply('✅ Estado del bot actualizado.')
  }
}