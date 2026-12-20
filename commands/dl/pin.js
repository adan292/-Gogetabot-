const PIXABAY_API_KEY = "59287093-390c31da89b1f70c5d173e28b"

export default {
  name: "pin",
  alias: ["pinterest", "pinterestimg"],
  category: "dl",
  desc: "Busca 10 imágenes",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const busqueda = args.join(" ").trim()

      if (!busqueda) {
        await sock.sendMessage(jid, { text: "⚠️ Escribe qué buscar:\nEj: *.pin Gogeta*\nEj: *.pin pianos*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando * " + busqueda + "*..." }, { quoted: m })

      let encontradas = []

      // 1. PIXABAY - para cosas reales: pianos, carros, paisajes
      try {
        const res = await fetch("https://pixabay.com/api/?key=" + PIXABAY_API_KEY + "&q=" + encodeURIComponent(busqueda) + "&image_type=photo&per_page=10&safesearch=false")
        const data = await res.json()
        console.log("Pixabay encontro:", data.hits?.length || 0)
        if (data.hits) for (const h of data.hits) if (h.largeImageURL) encontradas.push(h.largeImageURL)
      } catch (e) { console.log("Error Pixabay:", e.message) }

      // 2. SAFEBOORU - para ANIME como Gogeta, no bloquea
      if (encontradas.length < 10) {
        try {
          const tag = busqueda.toLowerCase().replace(/ /g, "_")
          const res2 = await fetch("https://safebooru.org/index.php?page=dapi&s=post&q=index&json=1&tags=" + encodeURIComponent(tag) + "&limit=20", {
            headers: { "User-Agent": "Mozilla/5.0" }
          })
          const text = await res2.text()
          if (!text.trim().startsWith("<")) {
            const posts = JSON.parse(text)
            if (Array.isArray(posts)) {
              for (const p of posts) {
                if (p.image && p.directory) {
                  encontradas.push("https://safebooru.org/images/" + p.directory + "/" + p.image)
                } else if (p.file_url) encontradas.push(p.file_url)
              }
            }
          }
          console.log("Safebooru total:", encontradas.length)
        } catch (e) { console.log("Error Safebooru:", e.message) }
      }

      // 3. GELBOORU - otro respaldo para anime
      if (encontradas.length < 10) {
        try {
          const tag = busqueda.toLowerCase().replace(/ /g, "_")
          const res3 = await fetch("https://gelbooru.com/index.php?page=dapi&s=post&q=index&json=1&tags=" + encodeURIComponent(tag) + "&limit=20", {
            headers: { "User-Agent": "Mozilla/5.0" }
          })
          const text3 = await res3.text()
          if (!text3.trim().startsWith("<")) {
            const data3 = JSON.parse(text3)
            const posts3 = data3.post || data3
            if (Array.isArray(posts3)) {
              for (const p of posts3) {
                if (p.file_url) encontradas.push(p.file_url)
              }
            }
          }
          console.log("Gelbooru total:", encontradas.length)
        } catch (e) { console.log("Error Gelbooru:", e.message) }
      }

      encontradas = [...new Set(encontradas)].slice(0, 10)
      console.log("Total final:", encontradas.length)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*.\n\nPrueba:\n*.pin pianos* (Pixabay)\n*.pin goku* (Safebooru)" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "📌 Encontré " + encontradas.length + " imágenes de *" + busqueda + "*, te las mando..." }, { quoted: m })

      let enviadas = 0
      for (let i = 0; i < encontradas.length; i++) {
        try {
          console.log("Descargando pin " + i + ": " + encontradas[i].slice(0, 80))
          const imgRes = await fetch(encontradas[i], {
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: AbortSignal.timeout(20000)
          })
          console.log("Status pin " + i + ":", imgRes.status)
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

      console.log("Enviadas:", enviadas)
      if (enviadas === 0) {
        await sock.sendMessage(jid, { text: "❌ Encontré links pero no pude descargar. Intenta de nuevo." }, { quoted: m })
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