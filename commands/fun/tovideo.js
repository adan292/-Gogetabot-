import { downloadMediaMessage } from "@whiskeysockets/baileys"
import sharp from "sharp"
import fs from "fs"

export default {
  name: "tovideo",
  alias: ["tovid", "tomp4", "togif"],
  category: "fun",
  desc: "Convierte un sticker animado a video",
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
          text: "⚠️ *Responde a un sticker animado con:*\n\n*.tovideo* - para convertirlo a video"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "⏳", key: m.key } })

      const buffer = await downloadMediaMessage(msgParaDescargar, "buffer", {}, {
        logger: undefined,
        reuploadRequest: sock.updateMediaMessage
      })

      // webp animado -> gif -> lo mandamos como video con gifPlayback
      const gifBuffer = await sharp(buffer, { animated: true }).gif().toBuffer()

      // Guardar temporal para mandarlo como video
      const rutaTemp = "./media/temp_tovideo.mp4"
      // WhatsApp acepta el gif como video si lo mandamos con gifPlayback
      // Lo guardamos como gif y lo mandamos
      fs.writeFileSync("./media/temp_tovideo.gif", gifBuffer)

      await sock.sendMessage(jid, {
        video: gifBuffer,
        gifPlayback: true,
        caption: "✅ Aquí tienes tu sticker en video 🎬\n\n👑 *GOGETA BOT*"
      }, { quoted: m })

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

      // Limpiar
      try { if (fs.existsSync("./media/temp_tovideo.gif")) fs.unlinkSync("./media/temp_tovideo.gif") } catch {}

    } catch (e) {
      console.log("Error tovideo:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error convirtiendo el sticker a video.\nSi el sticker no es animado, usa *.toimg*.\n\nError: " + e.message }, { quoted: m })
    }
  }
}