// Zyrix Bot © Axelix09
import { objetivo } from '../../src/util.js'
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['foto'],
  descripcion: 'foto de perfil',
  uso: 'foto [@user]',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const quien = objetivo(m) || m.sender
    const url = await bot.sock.profilePictureUrl(quien, 'image').catch(() => undefined)
    if (!url) return m.reply('No pude obtener la foto (puede estar oculta).')
    await bot.sock.sendImage(m.chat, { url }, { caption: '🖼️ Foto de perfil', quoted: m.event })
  }
}
