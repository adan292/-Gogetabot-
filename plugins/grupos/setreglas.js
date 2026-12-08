// Zyrix Bot © Axelix09
import { cambiar } from '../../src/settings.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['setreglas'],
  reaccion: '📜',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'define las reglas',
  uso: 'setreglas texto',
  ejecutar: (m) => {
    if (!m.argText) return m.reply('Uso: setreglas 1. Respeto\n2. Sin spam\n_Usá "setreglas reset" para borrarlas._')
    cambiar(m.chat, 'reglas', m.argText === 'reset' ? undefined : m.argText)
    return m.reply('✅ Reglas actualizadas.')
  }
}
