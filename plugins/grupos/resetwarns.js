// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { SOLO_ADMIN, jidLimpio, destino } from './_moderacion.js'

export default {
  nombres: ['resetwarns'],
  reaccion: '♻️',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'reinicia las advertencias de alguien',
  uso: 'resetwarns @user',
  ejecutar: async (m) => {
    const quien = await destino(m, { permitirAdmin: true, uso: 'resetwarns @user' })
    if (!quien) return
    const warns = { ...(grupo(m.chat).warns || {}) }
    delete warns[jidLimpio(quien.jid)]
    cambiar(m.chat, 'warns', Object.keys(warns).length ? warns : undefined)
    return m.say(`🧹 Advertencias de ${arroba(quien.jid)} reiniciadas.`, { mentions: [quien.jid] })
  }
}
