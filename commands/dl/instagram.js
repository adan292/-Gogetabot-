import { instagramGetUrl } from "instagram-url-direct"

export default {
  name: "instagram",
  alias: ["ig", "insta", "reel", "igdl"],
  category: "dl",
  desc: "Descarga Reels, fotos y videos de Instagram",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const url = args[0]

      if (!url || !url.includes("instagram.com")) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Pega el link de Instagram:*\n\nEj: *.ig https://www.instagram.com/reel/xxxxx/*\nEj: *.ig https://www.instagram.com/p/xxxxx/*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📸", key: m.key } })
      await sock.sendMessage(jid, { text: "⏳ Descargando de Instagram..." }, { quoted: m })

      const result = await instagramGetUrl(url)

      if (!result || !result.url_list || result.url_list.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No pude descargar ese link. Revisa que sea público y no de cuenta privada." }, { quoted: m })
        return
      }

      // Si es carrusel trae varios, si no solo 1
      for (let i = 0; i < result.url_list.length; i++) {
        const mediaUrl = result.url_list[i]

        const res = await fetch(mediaUrl)
        const buffer = Buffer.from(await res.arrayBuffer())

        if (buffer.length / (1024 * 1024) > 25) {
          await sock.sendMessage(jid, { text: "❌ Este archivo pesa mucho, lo salto." }, { quoted: m })
          continue
        }

        // Detectar si es video o foto por la url
        const esVideo = mediaUrl.includes(".mp4") || mediaUrl.includes("video")

        if (esVideo) {
          await sock.sendMessage(jid, {
            video: buffer,
            caption: i === 0 ? "📸 *Descargado de Instagram*\n\n👑 *GOGETA BOT*" : "",
            mimetype: "video/mp4"
          }, { quoted: m })
        } else {
          await sock.sendMessage(jid, {
            image: buffer,
            caption: i === 0 ? "📸 *Descargado de Instagram*\n\n👑 *GOGETA BOT*" : ""
          }, { quoted: m })
        }
      }

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error instagram:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error descargando de Instagram. Intenta con otro link.\n\nSi es de cuenta privada no se puede.\n\nError: " + e.message }, { quoted: m })
    }
  }
}