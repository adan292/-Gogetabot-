import play from "play-dl"
import fs from "fs"

export default {
  name: "ytmp4",
  alias: ["yt-video", "ytvideo"],
  category: "dl",
  desc: "Descarga video de un link de YouTube",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const url = args[0]

      if (!url || !url.includes("youtube.com") && !url.includes("youtu.be")) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Pega el link de YouTube:*\n\nEj: *.ytmp4 https://youtu.be/xxxxx*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "🎬", key: m.key } })
      await sock.sendMessage(jid, { text: "⏳ Descargando video del link..." }, { quoted: m })

      const info = await play.video_info(url)
      const titulo = info.video_details.title
      const canal = info.video_details.channel?.name || "YouTube"
      const duracion = info.video_details.durationInSec || 0

      if (duracion > 300) {
        await sock.sendMessage(jid, { text: "❌ El video dura más de 5 minutos, va a pesar mucho. Usa un link más corto." }, { quoted: m })
        return
      }

      const stream = await play.stream(url, { quality: 1 })
      const rutaTemp = "./media/temp_ytmp4_" + Date.now() + ".mp4"
      const writeStream = fs.createWriteStream(rutaTemp)
      stream.stream.pipe(writeStream)

      await new Promise((resolve, reject) => {
        writeStream.on("finish", resolve)
        writeStream.on("error", reject)
      })

      const stats = fs.statSync(rutaTemp)
      if (stats.size / (1024 * 1024) > 25) {
        fs.unlinkSync(rutaTemp)
        await sock.sendMessage(jid, { text: "❌ El video pesa más de 25MB, usa uno más corto." }, { quoted: m })
        return
      }

      const videoBuffer = fs.readFileSync(rutaTemp)

      await sock.sendMessage(jid, {
        video: videoBuffer,
        caption: "🎬 *" + titulo + "*\n👤 " + canal + "\n\n👑 *GOGETA BOT*",
        mimetype: "video/mp4",
        fileName: titulo + ".mp4"
      }, { quoted: m })

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

      try { fs.unlinkSync(rutaTemp) } catch {}

    } catch (e) {
      console.log("Error ytmp4:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error con ese link. Revisa que sea válido.\n\nError: " + e.message }, { quoted: m })
    }
  }
}