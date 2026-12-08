// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { SOLO_ADMIN, destino } from './_moderacion.js'

export default {
  nombres: ['unmute', 'desilenciar'],
  reaccion: '🔊',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'deja de silenciar',
  uso: 'unmute @user',
  ejecutar: async (m) => {
    const quien = await destino(m, { permitirAdmin: true, uso: 'unmute @user' })
    if (!quien) return
    const quitar = new Set([quien.clave, usuario(quien.participante.phoneNumber), usuario(quien.participante.lid)])
    const resto = (grupo(m.chat).silenciados || []).filter((id) => !quitar.has(id))
    cambiar(m.chat, 'silenciados', resto.length ? resto : undefined)
    return m.say(`🔊 ${arroba(quien.jid)} ya puede hablar.`, { mentions: [quien.jid] })
  }
}
