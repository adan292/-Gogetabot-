// ✅ API de Pixabay ya puesta - adánzx7
const PIXABAY_API_KEY = "59287093-390c31da89b1f70c5d173e28b"

export default {
  name: "pin",
  alias: ["pinterest", "pinterestimg"],
  category: "dl",
  desc: "Busca 10 imágenes con API Pixabay",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const busqueda = args.join(" ").trim()

      if (!busqueda) {
        await sock.sendMessage(jid, { text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin Gogeta*\nEj: *.pin pianos*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando * " + busqueda + "*..." }, { quoted: m })

      let encontradas = []

      // 1. PIXABAY API
      try {
        const res = await fetch("https://pixabay.com/api/?key=" + PIXABAY_API_KEY + "&q=" + encodeURIComponent(busqueda) + "&image_type=photo&per_page=10&safesearch=false")
        const data = await res.json()
        console.log("Pixabay encontro:", data.hits?.length || 0)
        if (data.hits) {
          for (const h of data.hits) {
            if (h.largeImageURL) encontradas.push(h.largeImageURL)
          }
        }
      } catch (e) { console.log("Error Pixabay:", e.message) }

      // 2. Danbooru + proxy - respaldo para anime como Gogeta
      if (encontradas.length < 10) {
        try {
          const tag = busqueda.toLowerCase().replace(/ /g, "_")
          const res2 = await fetch("https://danbooru.donmai.us/posts.json?tags=" + encodeURIComponent(tag) + "&limit=10&random=true", {
            headers: { "User-Agent": "Mozilla/5.0" }
          })
          const posts = await res2.json()
          if (Array.isArray(posts)) {
            for (const p of posts) {
              let url = p.large_file_url || p.file_url || p.preview_file_url
              if (url && url.includes("cdn.donmai.us")) {
                url = "https://wsrv.nl/?url=" + url.replace("https://", "") + "&output=jpg"
              }
              if (url) encontradas.push(url)
            }
          }
          console.log("Total con Danbooru:", encontradas.length)
        } catch (e) { console.log("Error Danbooru:", e.message) }
      }

      encontradas = [...new Set(encontradas)].slice(0, 10)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*. Intenta con otra palabra." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "📌 Encontré " + encontradas.length + " imágenes de *" + busqueda + "*, te las mando..." }, { quoted: m })

      let enviadas = 0
      for (let i = 0; i < encontradas.length; i++) {
        try {
          const imgRes = await fetch(encontradas[i], {
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: AbortSignal.timeout(20000)
          })
          if (!imgRes.ok) continue
          const buffer = Buffer.from(await imgRes.arrayBuffer())
          if (buffer.length < 5000) continue

          await sock.sendMessage(jid, {
            image: buffer,
            caption: i === 0 ? "📌 *" + busqueda + "*\n📷 Imagen " + (i + 1) + "/" + encontradas.length + "\n\n👑 *GOGETA BOT*" : "📷 Imagen " + (i + 1) + "/" + encontradas.length
          }, { quoted: m })

          enviadas++
          await new Promise(r => setTimeout(r, 700))
        } catch (e) { console.log("Error mandando pin " + i + ":", e.message) }
      }

      if (enviadas === 0) {
        await sock.sendMessage(jid, { text: "❌ No pude descargar las fotos." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "✅ Listo! Te mandé " + enviadas + " imágenes de *" + busqueda + "* 📌" }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error pin:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error buscando." }, { quoted: m })
    }
  }
}