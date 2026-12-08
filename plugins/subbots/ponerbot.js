// Zyrix Bot © Axelix09
import { incluirGrupo, ajustes } from '../../src/subbot-datos.js'
import { bot } from '../../src/contexto.js'
import { SUB, esDueno, numeroPedido } from './_control.js'

export default {
  nombres: ['ponerbot', 'devolverbot'],
  reaccion: '🤖',
  descripcion: 'vuelve a activar un sub-bot en este grupo',
  uso: '<numero>',
  soloGrupo: true,
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    if (m.sock.isSubBot) return m.reply('👤 Este comando va en el bot principal.')
    const excluidos = Object.entries(ajustes.excluidos || {})
      .filter(([, chats]) => chats.includes(m.chat))
      .map(([numero]) => numero)

    if (!excluidos.length) {
      return m.reply('ℹ️ Ningún sub-bot fue sacado de este grupo.')
    }

    let numero = numeroPedido(m)
    if (!numero && excluidos.length === 1) numero = excluidos[0]

    if (!excluidos.includes(numero)) {
      const lista = excluidos.map((n) => `> · wa.me/${n}`).join('\n')
      return m.reply(`❓ *¿A CUÁL VOLVEMOS?*\n\n${lista}\n\n> Usá: *%ponerbot <numero>*`)
    }

    if (!esDueno(m, numero) && !(await m.isAdmin()) && !bot.isOwner(m)) {
      return m.reply('👑 Solo el dueño del sub-bot, un admin del grupo o el dueño del bot puede devolverlo.')
    }

    incluirGrupo(numero, m.chat)
    return m.reply(`✅ *SUB-BOT DE VUELTA*\n\n> +${numero} vuelve a responder en este grupo.`)
  }
}
