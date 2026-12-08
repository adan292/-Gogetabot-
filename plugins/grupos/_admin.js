// Zyrix Bot © Axelix09
import { objetivo } from '../../src/util.js'

export const ADMIN = { soloGrupo: true, soloAdmin: true, botAdmin: true, categoria: 'grupos' }

export const sobreUsuario = (nombre, alias, descripcion, accion, ok, emoji = '⚙️') => ({
  nombres: [nombre, ...alias],
  reaccion: emoji,
  ...ADMIN,
  descripcion,
  uso: `${nombre} @user`,
  ejecutar: async (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply(`Mencioná a alguien o respondé a su mensaje: ${nombre} @user`)
    await accion(m.chat, quien)
    await m.reply(ok)
  }
})
