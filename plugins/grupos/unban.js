// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['unban'],
  reaccion: '🔓',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'quita a alguien de los baneados',
  uso: 'unban número',
  ejecutar: (m) => {
    const n = (m.args[0] || '').replace(/\D/g, '')
    if (!n) return m.reply('Uso: unban 5491122334455')
    const antes = grupo(m.chat).baneados || []
    const resto = antes.filter((b) => !b.ids.includes(n))
    if (resto.length === antes.length) return m.reply('Ese número no está en la lista 🤔')
    cambiar(m.chat, 'baneados', resto.length ? resto : undefined)
    return m.reply('✅ Quitado de la lista de baneados.')
  }
}
