// Zyrix Bot © Axelix09
import { cambiar } from '../../src/settings.js'
import { ADMIN } from './_grupo.js'

export default {
  nombres: ['setdespedida'],
  reaccion: '👋',
  ...ADMIN,
  descripcion: 'texto de despedida',
  uso: 'setdespedida Chau {usuario}',
  ejecutar: (m) => {
    if (!m.argText) return m.reply('Uso: setdespedida Chau {usuario}\n> Usá "setdespedida reset" para volver al texto por defecto.')
    cambiar(m.chat, 'textoDespedida', m.argText === 'reset' ? undefined : m.argText)
    return m.reply('✅ Texto de despedida actualizado.')
  }
}
