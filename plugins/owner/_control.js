// Zyrix Bot © Axelix09
import { objetivo } from '../../src/util.js'
import { sock } from '../../src/contexto.js'

export const OWNER = { soloDueno: true, oculto: true, categoria: 'owner' }

export const bloqueo = (nombre, accion, ok, emoji = '⛔') => ({
  nombres: nombre,
  reaccion: emoji,
  ...OWNER,
  descripcion: `${nombre} a un usuario`,
  uso: `${nombre} @user`,
  ejecutar: async (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply(`Uso: ${nombre} @user o número`)
    await sock.updateBlockStatus(quien, accion)
    await m.reply(ok)
  }
})
