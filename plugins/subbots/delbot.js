// Zyrix Bot © Axelix09
import { borrarSubBot, estaActivo, listarSesiones } from '../../src/subbots.js'
import { digitos } from '../../src/subbot-registry.js'
import { bot } from '../../src/contexto.js'
import { SUB, esDueno, numeroPedido } from './_control.js'

export default {
  nombres: ['delbot', 'borrarbot'],
  reaccion: '🗑️',
  descripcion: 'borra la sesión de un sub-bot (logout y elimina archivos)',
  uso: '<numero>',
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    let numero = numeroPedido(m)
    if (m.sock.isSubBot && !numero) numero = m.sock.subbotNumero
    if (!/^\d{8,15}$/.test(numero)) {
      return m.reply('❓ *FALTA EL NÚMERO*\n\n> Usá: %delbot <numero>\n> Si lo mandás desde tu sub-bot, sin número borra tu propia sesión.')
    }
    if (m.sock.isSubBot && numero !== m.sock.subbotNumero && !bot.isOwner(m)) {
      return m.reply('🚧 *NO CORRESPONDE*\n\n> Desde un sub-bot solo podés borrar tu propia sesión.\n> Las demás las gestiona el dueño del bot principal.')
    }
    const sesion = listarSesiones().find((s) => s.numero === numero)
    if (!sesion && !estaActivo(numero)) return m.reply(`ℹ️ No encuentro ninguna sesión del sub-bot +${numero}.`)
    if (!esDueno(m, numero)) return m.reply('👑 Solo el dueño de ese sub-bot o el dueño del bot puede borrarlo.')
    const esSiMismo = m.sock.isSubBot && digitos(m.sock.subbotNumero) === numero
    await m.reply(`🗑️ *BORRANDO SUB-BOT*\n\n> Cerrando sesión y eliminando los archivos de +${numero}...`)
    await borrarSubBot(numero)
    if (esSiMismo) return
    return m.reply(`🗑️ *SUB-BOT BORRADO*\n\n> Cerré la sesión y eliminé los archivos de +${numero}.`)
  }
}
