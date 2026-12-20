import yts from "yt-search"
import play from "play-dl"
import fs from "fs"

export default {
  name: "play2",
  alias: ["video", "ytmp4", "playvideo"],
  category: "dl",
  desc: "Descarga video de YouTube",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const busqueda = args.join(" ")

      if (!busqueda) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Escribe el nombre del video:*\n\nEj: *.play2 Bad Bunny - DTMF*\nEj: *.play2 Dragon Ball Super capitulo 1*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "🎬", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando video * " + busqueda + "*..." }, { quoted: m })

      const resultado = await yts(busqueda)
      const video = resultado.videos[0]

      if (!video) {
        await sock.sendMessage(jid, { text: "❌ No encontré nada, intenta con otro nombre." }, { quoted: m })
        return
      }

      // Si dura mas de 5 minutos va a pesar mucho
      const duracionSeg = video.seconds || 0
      if (duracionSeg > 300) {
        await sock.sendMessage(jid, { text: "❌ El video dura " + video.timestamp + ". Busca uno que dure menos de 5 minutos para que no pese tanto." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, {
        text: "⏳ Descargando video...\n\n🎬 *" + video.title + "*\n👤 " + video.author.name + "\n⏱️ " + video.timestamp + "\n👁️ " + video.views.toLocaleString() + " vistas\n\n_Espera un momento, el video tarda mas que el audio..._"
      }, { quoted: m })

      // Descargar video en 360p para que no pese tanto
      const stream = await play.stream(video.url, { quality: 1 })
      const rutaTemp = "./media/temp_play2_" + Date.now() + ".mp4"
      const writeStream = fs.createWriteStream(rutaTemp)
      stream.stream.pipe(writeStream)

      await new Promise((resolve, reject) => {
        writeStream.on("finish", resolve)
        writeStream.on("error", reject)
      })

      const stats = fs.statSync(rutaTemp)
      const sizeMB = stats.size / (1024 * 1024)
      if (sizeMB > 25) {
        fs.unlinkSync(rutaTemp)
        await sock.sendMessage(jid, { text: "❌ El video pesa mucho (" + sizeMB.toFixed(1) + "MB). Busca uno más corto." }, { quoted: m })
        return
      }

      const videoBuffer = fs.readFileSync(rutaTemp)

      await sock.sendMessage(jid, {
        video: videoBuffer,
        caption: "🎬 *" + video.title + "*\n👤 " + video.author.name + "\n⏱️ " + video.timestamp + "\n\n👑 *GOGETA BOT*",
        mimetype: "video/mp4",
        fileName: video.title + ".mp4"
      }, { quoted: m })

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

      try { fs.unlinkSync(rutaTemp) } catch {}

    } catch (e) {
      console.log("Error play2:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error descargando el video. Intenta de nuevo o con otro nombre.\n\nError: " + e.message }, { quoted: m })
    }
  }
}