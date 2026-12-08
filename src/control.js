// Zyrix Bot © Axelix09
import { ajustes, marcar } from './global.js'
import { usuario, identidad } from './util.js'

export const errores = []

export const instalar = (bot) => {
  bot.use(async (m, next) => {
    if (bot.isOwner(m)) return next()
    const ids = [usuario(m.sender), usuario(m.senderAlt), identidad(bot.sock, m.sender)].filter(Boolean)
    if (ajustes.negros.some((n) => ids.includes(n))) return
    if (ajustes.modo === 'privado') return
    const parsed = bot.parse(m.text)
    const entrada = parsed && bot.names.get(parsed.name)
    if (entrada && ajustes.off.includes(entrada.id)) {
      await m.reply('🚫 Ese comando está desactivado por el dueño.').catch(() => {})
      return
    }
    return next()
  })

  bot.on('command', ({ command }) => {
    ajustes.usos[command.id] = (ajustes.usos[command.id] || 0) + 1
    ajustes.total++
    marcar()
  })

  bot.on('command.error', ({ command, error }) => {
    if (command) {
      ajustes.usos[command.id] = (ajustes.usos[command.id] || 0) + 1
      ajustes.total++
    }
    errores.push({ cuando: Date.now(), comando: command?.id ?? '?', mensaje: String(error?.message || error).slice(0, 160) })
    if (errores.length > 20) errores.shift()
    marcar()
  })
}
