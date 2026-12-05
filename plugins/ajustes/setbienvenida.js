// Zyrix Bot © Axelix09
import { cambiar } from '../../src/settings.js'
import { ADMIN } from './_grupo.js'

export default {
  nombres: ['setbienvenida'],
  ...ADMIN,
  descripcion: 'texto de bienvenida',
  uso: 'setbienvenida Hola {usuario} a {grupo}',
  ejecutar: (m) => {
    if (!m.argText) return m.reply('Uso: setbienvenida Hola {usuario}, bienvenido a {grupo} (somos {total})\n_Usá "setbienvenida reset" para volver al texto por defecto._')
    cambiar(m.chat, 'textoBienvenida', m.argText === 'reset' ? undefined : m.argText)
    return m.reply('✅ Texto de bienvenida actualizado.')
  }
}
