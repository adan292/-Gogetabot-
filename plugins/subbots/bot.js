// Zyrix Bot © Axelix09
import { iniciarSubBot, pausarSubBot, pausarTodos, estaActivo, tieneSesion } from '../../src/subbots.js'
import { digitos } from '../../src/subbot-registry.js'
import { bot } from '../../src/contexto.js'
import { SUB } from './_control.js'

export default {
  nombres: ['bot', 'botonoff'],
  reaccion: '🤖',
  descripcion: 'pausa o reanuda tu sub-bot ya vinculado (para conectar uno nuevo, usá serbot)',
  uso: 'on | off',
  espera: 5,
  ...SUB,
  ejecutar: async (m) => {
    const prefijo = bot.config?.prefijos?.[0] || '%'
    const accion = String(m.args[0] || '').toLowerCase()

    if (!['on', 'off'].includes(accion)) {
      return m.reply(`🤖 *SUB-BOT*\n\n> *${prefijo}serbot* — conectá tu número como sub-bot\n> *${prefijo}bot on* — reanudá tu sub-bot\n> *${prefijo}bot off* — pausá tu sub-bot`)
    }

    if (accion === 'off' && String(m.args[1] || '').toLowerCase() === 'todos') {
      if (m.sock.isSubBot || !bot.isOwner(m)) return m.reply('👑 Solo el dueño del bot principal puede apagar todos.')
      const total = await pausarTodos()
      return m.reply(`⏸️ *SUB-BOTS APAGADOS*\n\n> Se pausaron *${total}* sub-bot(s).\n> El bot principal sigue activo.`)
    }

    if (m.sock.isSubBot) {
      const numero = m.sock.subbotNumero
      if (digitos(m.sender) !== digitos(numero) && !bot.isOwner(m)) {
        return m.reply('👑 Este control es del dueño de ese sub-bot.')
      }
      if (accion === 'on') return m.reply(`✅ *BOT ACTIVO*\n\n> Este sub-bot (+${numero}) ya está encendido.`)
      await m.reply(`⏸️ *BOT OFF*\n\n> Tu sub-bot (+${numero}) se pausó.\n> Reanudalo desde el bot principal con *${prefijo}bot on*.`)
      return pausarSubBot(numero)
    }

    const pedido = digitos(m.args[1])
    const numero = bot.isOwner(m) && pedido ? pedido : digitos(m.sender)
    if (!/^\d{8,15}$/.test(numero)) {
      return m.reply(`🤖 *SUB-BOT*\n\n> *${prefijo}serbot* — conectá tu número como sub-bot\n> *${prefijo}bot on* — reanudá tu sub-bot\n> *${prefijo}bot off* — pausá tu sub-bot`)
    }

    if (accion === 'off') {
      if (!estaActivo(numero)) return m.reply(`ℹ️ *BOT OFF*\n\n> El sub-bot (+${numero}) ya estaba apagado.`)
      await pausarSubBot(numero)
      return m.reply(`⏸️ *BOT OFF*\n\n> Se pausó solo el sub-bot (+${numero}).\n> Los demás sub-bots no fueron afectados.`)
    }

    if (!tieneSesion(numero)) {
      return m.reply(`⚠️ *SIN SESIÓN*\n\n> No existe una sesión guardada para +${numero}.\n> Usá *${prefijo}serbot* para vincular tu número.`)
    }
    if (estaActivo(numero)) return m.reply(`✅ *BOT ON*\n\n> El sub-bot (+${numero}) ya está activo.`)

    const entrada = iniciarSubBot(numero, { dueno: digitos(m.sender) })
    if (!entrada) return m.reply('😵 *NO DISPONIBLE*\n\n> Ahora no hay memoria suficiente para otro sub-bot. Probá más tarde.')
    return m.reply(`▶️ *BOT ON*\n\n> Levantando la sesión guardada de +${numero}...`)
  }
}
