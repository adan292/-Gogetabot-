// Zyrix Bot © Axelix09
import { excluirGrupo } from '../../src/subbot-datos.js'
import { SUB, esDueno } from './_control.js'

export default {
  nombres: ['sacarbot', 'sacarsub'],
  reaccion: '🤖',
  descripcion: 'saca tu sub-bot de este grupo (deja de responder acá)',
  soloGrupo: true,
  espera: 3,
  ...SUB,
  ejecutar: async (m) => {
    if (!m.sock.isSubBot) {
      return m.reply('👤 *EN EL SUB-BOT*\n\n> Este comando va en tu sub-bot, dentro del grupo que querés que ignore.\n> Para volver a activarlo usá *%ponerbot <numero>* desde el bot principal.')
    }
    const numero = m.sock.subbotNumero
    if (!esDueno(m, numero) && !(await m.isAdmin())) {
      return m.reply('👑 Solo el dueño del sub-bot o un admin del grupo puede sacarlo de acá.')
    }
    excluirGrupo(numero, m.chat)
    return m.reply(`🚪 *SUB-BOT FUERA*\n\n> +${numero} deja de responder en este grupo.\n> Su sesión sigue activa en el resto de los chats.\n> Para volver a activarlo: *%ponerbot ${numero}* desde el bot principal.`)
  }
}
