import { downloadMediaMessage } from "@whiskeysockets/baileys"
import sharp from "sharp"

export default {
  name: "toimg",
  alias: ["toimage", "aimg", "png"],
  category: "fun",
  desc: "Convierte un sticker a imagen",
  async execute(sock, m) {
    try {
      const jid = m.key.remoteJid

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

      if (tipo !== "stickerMessage") {
        await sock.sendMessage(jid, {
          text: "⚠️ *Responde a un sticker con:*\n\n*.toimg* - para convertirlo a foto"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "⏳", key: m.key } })

      const buffer = await downloadMediaMessage(msgParaDescargar, "buffer", {}, {
        logger: undefined,
        reuploadRequest: sock.updateMediaMessage
      })

      // Convertir webp (sticker) -> png
      const imagenBuffer = await sharp(buffer).png().toBuffer()

      await sock.sendMessage(jid, {
        image: imagenBuffer,
        caption: "✅ Aquí tienes tu sticker en imagen 🖼️\n\n👑 *GOGETA BOT*"
      }, { quoted: m })

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error toimg:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error convirtiendo el sticker.\n\nError: " + e.message }, { quoted: m })
    }
  }
}