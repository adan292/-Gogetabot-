// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

export default {
  nombres: ['descripcion'],
  reaccion: '📝',
  ...ADMIN,
  descripcion: 'cambia la descripción',
  uso: 'descripcion texto',
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: descripcion texto nuevo')
    await g.describe(m.chat, m.argText)
    await m.reply('✅ Descripción actualizada.')
  }
}
