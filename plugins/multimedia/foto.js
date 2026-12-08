// Zyrix Bot © Axelix09
import { objetivo, fotoPerfil, candidatosFoto, conTope, FOTO_DEFECTO } from '../../src/util.js'
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['foto'],
  reaccion: '📷',
  descripcion: 'foto de perfil',
  uso: 'foto [@user]',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const quien = objetivo(m) || m.sender
    const participante = m.isGroup ? await conTope(bot.sock.groups.participant(m.chat, quien), 5000) : null
    const url = await fotoPerfil(bot.sock, quien, candidatosFoto(participante))
    const caption = url === FOTO_DEFECTO ? '🖼️ No tiene foto de perfil, va la clásica.' : '🖼️ Foto de perfil'
    await bot.sock.sendImage(m.chat, { url }, { caption, quoted: m.event })
  }
}
