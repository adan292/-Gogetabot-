// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { negrita } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { SOLO_ADMIN } from './_gestion.js'

export default {
  nombres: ['delnota'],
  reaccion: '🗑️',
  ...SOLO_ADMIN,
  descripcion: 'borra una nota del grupo',
  uso: 'delnota nombre',
  ejecutar: (m) => {
    const nombre = normalizar(m.args[0] || '')
    const notas = { ...(grupo(m.chat).notas || {}) }
    if (!nombre) return m.reply('Uso: delnota nombre')
    if (!notas[nombre]) return m.reply('Esa nota no existe 🤔')
    delete notas[nombre]
    cambiar(m.chat, 'notas', Object.keys(notas).length ? notas : undefined)
    return m.reply(`🗑️ Nota ${negrita(nombre)} borrada.`)
  }
}
