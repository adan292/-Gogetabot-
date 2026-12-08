// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['setnombre'],
  reaccion: '✏️',
  ...OWNER,
  descripcion: 'cambia el nombre del bot',
  uso: 'setnombre texto',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: setnombre Nuevo nombre')
    await sock.updateProfileName(m.argText)
    return m.reply('✅ Nombre del bot actualizado.')
  }
}