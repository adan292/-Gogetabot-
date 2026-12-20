import { downloadMediaMessage } from "@whiskeysockets/baileys"
import { Sticker, StickerTypes } from "wa-sticker-formatter"

export default {
  name: "sticker",
  alias: ["s", "stiker", "stk"],
  category: "fun",
  desc: "Crea un sticker de una imagen o video",
  async execute(sock, m, { botName }) {
    try {
      const jid = m.key.remoteJid

      // Busca la imagen: si es respuesta a un mensaje, usa ese. Si no, usa el mismo mensaje
      let msgParaDescargar = m
      let quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage

      if (quoted) {
        msgParaDescargar = {
          key: {
            remoteJid: jid,
            id: m.message.extendedTextMessage.contextInfo.stanzaId,
            participant: m.message.extendedTextMessage.contextInfo.participant
          },
          message: quoted
        }
      }

      const tipo = Object.keys(msgParaDescargar.message || {})[0]

      const esImagen = tipo === "imageMessage"
      const esVideo = tipo === "videoMessage"
      const esSticker = tipo === "stickerMessage"

      if (!esImagen && !esVideo && !esSticker) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Responde a una imagen o video con:*\n\n*.s* - para crear sticker\n*.sticker* - igual\n\nTambién puedes enviar la foto con el caption *.s*"
        }, { quoted: m })
        return
      }

      // Si es video, que no sea muy largo
      if (esVideo) {
        const segundos = msgParaDescargar.message.videoMessage?.seconds || 0
        if (segundos > 10) {
          await sock.sendMessage(jid, { text: "❌ El video debe durar máximo 10 segundos para sticker animado" }, { quoted: m })
          return
        }
      }

      await sock.sendMessage(jid, { react: { text: "⏳", key: m.key } })

      const buffer = await downloadMediaMessage(msgParaDescargar, "buffer", {}, {
        logger: undefined,
        reuploadRequest: sock.updateMediaMessage
      })

      // Crear el sticker
      const sticker = new Sticker(buffer, {
        pack: "GOGETA BOT",
        author: "adánzx7 👑",
        type: esVideo ? StickerTypes.FULL : StickerTypes.FULL,
        categories: ["🤖", "⚡"],
        id: "gogeta",
        quality: 70,
        background: "transparent"
      })

      const stickerBuffer = await sticker.toBuffer()

      await sock.sendMessage(jid, { sticker: stickerBuffer }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error sticker:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error creando el sticker. Asegúrate de responder a una imagen o video.\n\nError: " + e.message }, { quoted: m })
    }
  }
}