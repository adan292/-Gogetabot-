// Zyrix Bot © Axelix09
import { subbotsHabilitados, iniciarSubBot, estaActivo, totalActivos, limiteActivos, tieneSesion } from '../../src/subbots.js'
import { digitos } from '../../src/subbot-registry.js'
import { bot } from '../../src/contexto.js'
import { SUB } from './_control.js'

const espera = (ms) => new Promise((r) => setTimeout(r, ms))

export default {
  nombres: ['serbot', 'jadibot', 'code'],
  descripcion: 'conectá tu número como sub-bot: te doy un código para vincular WhatsApp',
  uso: 'serbot [numero]',
  espera: 5,
  ...SUB,
  ejecutar: async (m) => {
    const prefijo = bot.config?.prefijos?.[0] || '%'
    if (m.sock.isSubBot) {
      return m.reply('⚠️ *SOLO BOT PRINCIPAL*\n\n> Este comando se usa en el bot principal.\n> Buscalo y pedí tu código allá.')
    }
    const remitente = [m.sender, m.senderAlt]
      .filter((x) => String(x || '').endsWith('@s.whatsapp.net'))
      .map((x) => digitos(x))[0] || ''
    const pedido = digitos(m.args[0])
    const numero = (bot.isOwner(m) || !remitente) && pedido ? pedido : remitente
    if (!/^\d{8,15}$/.test(numero)) {
      return m.reply(`🤖 *NÚMERO NO DETECTADO*\n\n> WhatsApp no me permitió leer tu número automáticamente.\n> Escribilo con código de país, sin + ni espacios:\n> *${prefijo}serbot 5491112345678*`)
    }
    if (!subbotsHabilitados()) return m.reply('🚫 *SUB-BOTS DESACTIVADOS*\n\n> El dueño desactivó el sistema de sub-bots globalmente.')
    if (m.isGroup) return m.reply('💬 *AL PRIVADO*\n\n> Pedime el código por mensaje privado para dártelo sin testigos.')
    if (estaActivo(numero)) return m.reply(`ℹ️ *SESIÓN ACTIVA*\n\n> Ya tenés un sub-bot funcionando.\n> Usá *${prefijo}stopbot* para pausarlo.`)
    if (totalActivos() >= limiteActivos()) {
      return m.reply(`❌ *LÍMITE ALCANZADO*\n\n> No se pueden conectar más de *${limiteActivos()}* sub-bots en este servidor.`)
    }

    const reconectando = tieneSesion(numero)
    const aviso = (texto) => m.reply(texto).catch(() => {})
    const entrada = iniciarSubBot(numero, {
      dueno: remitente || pedido || numero,
      alCodigo: async (codigo) => {
        await aviso('🤖 *VINCULÁ TU NÚMERO*\n\n> ✦ *Paso 1:* Abrí WhatsApp > Dispositivos vinculados.\n> ✦ *Paso 2:* Tocá *Vincular con el número de teléfono*.\n> ✦ *Paso 3:* Escribí el código de abajo.\n\n> ⏳ El código vence en unos minutos.')
        await espera(900)
        await aviso('`' + codigo + '`')
      },
      alAbrir: () => aviso(reconectando
        ? '✅ *SUB-BOT ACTIVO*\n\n> Tu sesión guardada ya está operando.'
        : '✅ *CONEXIÓN EXITOSA*\n\n> Tu sub-bot ya está activo 🎉 Te mandé un mensaje a tu chat personal.'),
      alExpirar: () => aviso(`⏳ *TIEMPO AGOTADO*\n\n> No pusiste el código a tiempo. Volvé a usar *${prefijo}serbot*.`),
      alCerrar: (motivo) => aviso(`⚠️ *SESIÓN CERRADA*\n\n> No pude mantener la sesión del sub-bot (+${numero}).\n> Motivo: ${motivo || 'desconocido'}`)
    })

    if (!entrada) return m.reply('😵 *NO DISPONIBLE*\n\n> Ahora no hay memoria suficiente para otro sub-bot. Probá más tarde.')
    return m.reply(reconectando
      ? '♻️ *RECONECTANDO*\n\n> Levantando tu sesión guardada, dame un momento.'
      : `⏳ *PROCESANDO*\n\n> Generando un código de vinculación para +${numero}...`)
  }
}
