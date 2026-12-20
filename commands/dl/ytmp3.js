import play from "play-dl"
import fs from "fs"

export default {
  name: "ytmp3",
  alias: ["yt-audio", "ytaudio"],
  category: "dl",
  desc: "Descarga audio de un link de YouTube",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const url = args[0]

      if (!url || !url.includes("youtube.com") && !url.includes("youtu.be")) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Pega el link de YouTube:*\n\nEj: *.ytmp3 https://youtu.be/xxxxx*\nEj: *.ytmp3 https://www.youtube.com/watch?v=xxxxx*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "🎵", key: m.key } })
      await sock.sendMessage(jid, { text: "⏳ Descargando audio del link..." }, { quoted: m })

      const info = await play.video_info(url)
      const titulo = info.video_details.title
      const canal = info.video_details.channel?.name || "YouTube"

      const stream = await play.stream(url, { quality: 2 })
      const rutaTemp = "./media/temp_ytmp3_" + Date.now() + ".mp3"
      const writeStream = fs.createWriteStream(rutaTemp)
      stream.stream.pipe(writeStream)

      await new Promise((resolve, reject) => {
        writeStream.on("finish", resolve)
        writeStream.on("error", reject)
      })

      const stats = fs.statSync(rutaTemp)
      if (stats.size / (1024 * 1024) > 15) {
        fs.unlinkSync(rutaTemp)
        await sock.sendMessage(jid, { text: "❌ El audio pesa más de 15MB, usa un video más corto." }, { quoted: m })
        return
      }

      const audioBuffer = fs.readFileSync(rutaTemp)

      await sock.sendMessage(jid, {
        audio: audioBuffer,
        mimetype: "audio/mpeg",
        fileName: titulo + ".mp3"
      }, { quoted: m })

      await sock.sendMessage(jid, { text: "🎵 *" + titulo + "*\n👤 " + canal + "\n\n👑 *GOGETA BOT*" }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

      try { fs.unlinkSync(rutaTemp) } catch {}

    } catch (e) {
      console.log("Error ytmp3:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error con ese link. Revisa que sea un link válido de YouTube.\n\nError: " + e.message }, { quoted: m })
    }
  }
}