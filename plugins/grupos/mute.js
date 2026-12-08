// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { ADMIN, destino } from './_moderacion.js'

export default {
  nombres: ['mute', 'silenciar'],
  reaccion: '🔇',
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'borra los mensajes de alguien',
  uso: 'mute @user',
  ejecutar: async (m) => {
    const quien = await destino(m, { uso: 'mute @user' })
    if (!quien) return
    const lista = new Set(grupo(m.chat).silenciados || [])
    for (const id of [quien.clave, usuario(quien.participante.phoneNumber), usuario(quien.participante.lid)]) if (id) lista.add(id)
    cambiar(m.chat, 'silenciados', [...lista])
    return m.say(`🔇 ${arroba(quien.jid)} fue silenciado: borro sus mensajes.`, { mentions: [quien.jid] })
  }
}
