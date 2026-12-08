// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { usuario } from '../../src/util.js'
import { g } from '../../src/contexto.js'
import { ADMIN, destino } from './_moderacion.js'

export default {
  nombres: ['ban', 'banear'],
  reaccion: '🔨',
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'expulsa y no deja volver',
  uso: 'ban @user',
  ejecutar: async (m) => {
    const quien = await destino(m, { uso: 'ban @user' })
    if (!quien) return
    await g.kick(m.chat, quien.jid)
    const p = quien.participante
    const ids = [...new Set([usuario(p.phoneNumber), quien.clave, usuario(p.jid), usuario(p.lid)].filter(Boolean))]
    const actuales = (grupo(m.chat).baneados || []).filter((b) => !b.ids.some((x) => ids.includes(x)))
    cambiar(m.chat, 'baneados', [...actuales, { ids, desde: Date.now() }])
    return m.reply('🔨 Baneado: si vuelve a entrar, lo saco.')
  }
}