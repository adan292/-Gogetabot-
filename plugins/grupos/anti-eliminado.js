// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { sock } from '../../src/contexto.js'
import { arroba, chica, negrita } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { recientes } from './_gestion.js'

const soyYo = (jid) => {
  const yo = sock.auth?.state?.creds?.me
  if (!yo || !jid) return false
  const propios = new Set([usuario(yo.id), usuario(yo.lid)].filter(Boolean))
  return propios.has(usuario(jid))
}

const reenviarMedia = async (chat, tipo, mensaje, caption, de) => {
  const buffer = await sock.downloadMedia(mensaje)
  if (!buffer?.length) throw new Error('la media ya no está disponible')
  if (tipo === 'video') return sock.sendVideo(chat, buffer, { caption, mentions: [de] })
  if (tipo === 'audio') return sock.sendAudio(chat, buffer)
  if (tipo === 'sticker') return sock.sendSticker(chat, buffer)
  if (tipo === 'document') return sock.sendDocument(chat, buffer, { fileName: mensaje.documentMessage?.fileName || 'archivo', mimetype: mensaje.documentMessage?.mimetype })
  return sock.sendImage(chat, buffer, { caption, mentions: [de] })
}

export default {
  preparar: () => {
    sock.on('message.revoke', async ({ chat, key, author }) => {
      if (!chat?.endsWith('@g.us') || key?.fromMe || soyYo(author)) return
      if (!grupo(chat).antieliminado) return
      const hallado = (recientes.get(chat) || []).find((e) => e.id === key?.id)
      if (!hallado) return
      const aviso = `🗑️ ${arroba(author)} ${negrita('eliminó')}:\n`
      if (hallado.tipo && hallado.mensaje) {
        try {
          await reenviarMedia(chat, hallado.tipo, hallado.mensaje, aviso, author)
        } catch {
          await sock.sendText(chat, `${aviso}_(${chica('era un archivo y ya no se puede bajar')})_`, { mentions: [author] }).catch(() => {})
        }
        return
      }
      if (hallado.texto) {
        await sock.sendText(chat, aviso + hallado.texto, { mentions: [author] }).catch(() => {})
        return
      }
      await sock.sendText(chat, `${aviso}_${chica('mensaje sin texto ni archivo')}_`, { mentions: [author] }).catch(() => {})
    })
  }
}
