import fs from "fs"

export default {
  name: "tiktok",
  alias: ["tt", "tk", "tiktokdl"],
  category: "dl",
  desc: "Descarga video de TikTok sin marca de agua",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const url = args[0]

      if (!url || !url.includes("tiktok.com")) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Pega el link de TikTok:*\n\nEj: *.tiktok https://www.tiktok.com/@usuario/video/xxxxx*\nEj: *.tt https://vm.tiktok.com/xxxxx/*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "🎬", key: m.key } })
      await sock.sendMessage(jid, { text: "⏳ Descargando TikTok sin marca de agua..." }, { quoted: m })

      // API gratuita sin marca de agua
      const res = await fetch("https://www.tikwm.com/api/?url=" + encodeURIComponent(url), {
        headers: { "User-Agent": "Mozilla/5.0" }
      })
      const json = await res.json()

      if (!json.data || !json.data.play) {
        await sock.sendMessage(jid, { text: "❌ No pude descargar ese TikTok. Revisa que el link sea público y no sea privado." }, { quoted: m })
        return
      }

      const data = json.data
      const titulo = data.title || "Video de TikTok"
      const autor = data.author?.nickname || data.author?.unique_id || "TikTok"
      const videoUrl = data.play // sin marca de agua
      const musicaUrl = data.music

      // Descargar video
      const videoRes = await fetch(videoUrl, { headers: { "User-Agent": "Mozilla/5.0" } })
      const videoBuffer = Buffer.from(await videoRes.arrayBuffer())

      if (videoBuffer.length / (1024 * 1024) > 25) {
        await sock.sendMessage(jid, { text: "❌ El video pesa más de 25MB, no lo puedo mandar por WhatsApp." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, {
        video: videoBuffer,
        caption: "🎬 *" + titulo.slice(0, 100) + "*\n👤 @" + autor + "\n❤️ " + (data.digg_count || 0).toLocaleString() + " likes | 💬 " + (data.comment_count || 0).toLocaleString() + " comentarios\n\n👑 *GOGETA BOT*",
        mimetype: "video/mp4",
        fileName: "tiktok_gogeta.mp4"
      }, { quoted: m })

      // Si quieres también el audio, manda .tiktok + audio? Por ahora solo video
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error tiktok:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error descargando el TikTok. Intenta con otro link.\n\nError: " + e.message }, { quoted: m })
    }
  }
}