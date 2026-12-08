// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

export default {
  nombres: ['nombre'],
  reaccion: '✏️',
  ...ADMIN,
  descripcion: 'cambia el nombre del grupo',
  uso: 'nombre texto',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: nombre Nuevo nombre del grupo')
    await g.rename(m.chat, m.argText)
    await m.reply('✅ Nombre actualizado.')
  }
}
