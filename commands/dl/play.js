const APIKEY = "Bunny_girl_bot"

// 👇 CAMBIA ESTA URL por la de tu API
// Ejemplo: "https://api.ejemplo.com/api/ytplay"
// El código le agrega solo ?query=...&apikey=Bunny_girl_bot
const API_URL = "https://api.alyacore.xyz/dl/play"

export default {
  name: "play",
  alias: ["musica", "song", "ytplay"],
  category: "dl",
  desc: "Buscar y descargar música",

  async execute(sock, m, { jid, args, prefix }) {
    const query = args.join(" ").trim()
    if (!query) {
      return sock.sendMessage(jid, {
        text: `🎵 *Uso:* ${prefix}play <canción>\nEjemplo: ${prefix}play Bad Bunny DtMF`
      }, { quoted: m })
    }

    await sock.sendMessage(jid, { react: { text: "🎵", key: m.key } })
    await sock.sendMessage(jid, { text: `🔎 Buscando: *${query}*...` }, { quoted: m })

    try {
      // Prueba los formatos más comunes de APIs de bots
      const urls = [
        `${API_URL}?query=${encodeURIComponent(query)}&apikey=${APIKEY}`,
        `${API_URL}?q=${encodeURIComponent(query)}&apikey=${APIKEY}`,
        `${API_URL}?message=${encodeURIComponent(query)}&apikey=${APIKEY}`,
        `${API_URL}?url=${encodeURIComponent(query)}&apikey=${APIKEY}`,
      ]

      let data = null
      let lastError = ""

      for (const url of urls) {
        try {
          const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } })
          const text = await res.text()
          try { data = JSON.parse(text) } catch { lastError = text.slice(0, 200); continue }
          if (data) break
        } catch (e) { lastError = e.message }
      }

      if (!data) throw new Error(lastError || "La API no respondió JSON")

      console.log("📦 Respuesta API play:", JSON.stringify(data).slice(0, 500))

      // Busca el audio en cualquier formato de respuesta
      const r = data.result || data.data || data
      const audioUrl =
        r.download?.url || r.download || r.audio || r.mp3 || r.url ||
        r.link || r.dl || data.download?.url || data.url

      const titulo = r.title || r.titulo || r.name || query
      const thumb = r.thumbnail || r.thumb || r.image || r.cover
      const duracion = r.duration || r.duracion || r.timestamp || ""
      const canal = r.author?.name || r.author || r.channel || r.artista || ""

      if (!audioUrl || typeof audioUrl !== "string" || !audioUrl.startsWith("http")) {
        return sock.sendMessage(jid, {
          text: `❌ La API respondió pero no trajo el audio.\n\nRespuesta:\n\`\`\`${JSON.stringify(data).slice(0, 800)}\`\`\`\n\nMándame esa respuesta y te lo ajusto en 1 minuto.`
        }, { quoted: m })
      }

      // Info con miniatura
      const info = `╭─「 🎵 𝐏𝐋𝐀𝐘 」\n│ 🎶 *${titulo}*\n${canal ? `│ 👤 ${canal}\n` : ""}${duracion ? `│ ⏱️ ${duracion}\n` : ""}│ 💙 Gogeta Bot\n╰─────────────────\n⬇️ Descargando audio...`

      if (thumb) {
        try {
          await sock.sendMessage(jid, { image: { url: thumb }, caption: info }, { quoted: m })
        } catch {
          await sock.sendMessage(jid, { text: info }, { quoted: m })
        }
      } else {
        await sock.sendMessage(jid, { text: info }, { quoted: m })
      }

      // Audio
      await sock.sendMessage(jid, {
        audio: { url: audioUrl },
        mimetype: "audio/mpeg",
        fileName: `${titulo}.mp3`,
        ptt: false
      }, { quoted: m })

    } catch (e) {
      console.log("Error play:", e)
      await sock.sendMessage(jid, {
        text: `❌ Error en .play: ${e.message}\n\nRevisa que pusiste bien la URL de la API en play.js`
      }, { quoted: m })
    }
  }
}
