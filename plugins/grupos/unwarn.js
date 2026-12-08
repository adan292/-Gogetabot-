// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { SOLO_ADMIN, jidLimpio, destino } from './_moderacion.js'

export default {
  nombres: ['unwarn'],
  reaccion: '♻️',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'quita una advertencia',
  uso: 'unwarn @user',
  ejecutar: async (m) => {
    const quien = await destino(m, { permitirAdmin: true, uso: 'unwarn @user' })
    if (!quien) return
    const warns = { ...(grupo(m.chat).warns || {}) }
    const clave = jidLimpio(quien.jid)
    if (!warns[clave]) return m.reply('No tiene advertencias 🙂')
    warns[clave]--
    if (!warns[clave]) delete warns[clave]
    cambiar(m.chat, 'warns', Object.keys(warns).length ? warns : undefined)
    return m.say(`✅ ${arroba(quien.jid)} ahora tiene ${warns[clave] || 0} advertencias.`, { mentions: [quien.jid] })
  }
}
