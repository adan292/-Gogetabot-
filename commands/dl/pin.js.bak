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
        await sock.sendMessage(jid, { text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin Gogeta*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando * " + busqueda + "*..." }, { quoted: m })

      let encontradas = []

      // 1. Danbooru - MEJOR para anime (Gogeta, Goku, etc)
      try {
        const tag = busqueda.toLowerCase().replace(/ /g, "_")
        const res = await fetch("https://danbooru.donmai.us/posts.json?tags=" + encodeURIComponent(tag) + "&limit=20&random=true", {
          headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
        })
        const posts = await res.json()
        if (Array.isArray(posts)) {
          for (const p of posts) {
            // Usar large_file_url que es el que SI deja descargar, file_url a veces bloquea
            if (p.large_file_url) encontradas.push(p.large_file_url)
            else if (p.file_url) encontradas.push(p.file_url)
            else if (p.preview_file_url) encontradas.push(p.preview_file_url)
          }
        }
        console.log("Danbooru encontro:", encontradas.length)
      } catch (e) { console.log("Error Danbooru:", e.message) }

      // 2. Openverse - para cosas generales
      if (encontradas.length < 10) {
        try {
          const res2 = await fetch("https://api.openverse.org/v1/images/?q=" + encodeURIComponent(busqueda) + "&page_size=20", {
            headers: { "User-Agent": "Mozilla/5.0" }
          })
          const text = await res2.text()
          // Si viene HTML en vez de JSON, lo salto, no rompo el comando
          if (text.trim().startsWith("{")) {
            const data = JSON.parse(text)
            if (data.results) {
              for (const r of data.results) if (r.url) encontradas.push(r.url)
            }
          }
          console.log("Openverse total:", encontradas.length)
        } catch (e) { console.log("Error Openverse:", e.message) }
      }

      // 3. Wikimedia - para cosas reales como pianos
      if (encontradas.length < 10) {
        try {
          const res3 = await fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=" + encodeURIComponent(busqueda) + "&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*")
          const data3 = await res3.json()
          const pages = data3.query?.pages || {}
          for (const key in pages) {
            const url = pages[key].imageinfo?.[0]?.thumburl || pages[key].imageinfo?.[0]?.url
            if (url) encontradas.push(url)
          }
        } catch {}
      }

      encontradas = [...new Set(encontradas)].filter(u => u.startsWith("https://")).slice(0, 10)
      console.log("Total final para enviar:", encontradas.length)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "📌 Encontré " + encontradas.length + " imágenes de *" + busqueda + "*, te las mando..." }, { quoted: m })

      let enviadas = 0
      for (let i = 0; i < encontradas.length; i++) {
        try {
          console.log("Descargando pin " + i + ": " + encontradas[i].slice(0, 80))
          const imgRes = await fetch(encontradas[i], {
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
              "Referer": "https://danbooru.donmai.us/"
            },
            signal: AbortSignal.timeout(20000)
          })
          console.log("Status pin " + i + ":", imgRes.status, "Tipo:", imgRes.headers.get("content-type"))
          if (!imgRes.ok) continue
          const buffer = Buffer.from(await imgRes.arrayBuffer())
          console.log("Tamaño pin " + i + ":", buffer.length)
          if (buffer.length < 5000) continue

          await sock.sendMessage(jid, {
            image: buffer,
            caption: i === 0 ? "📌 *" + busqueda + "*\n📷 Imagen " + (i + 1) + "/" + encontradas.length + "\n\n👑 *GOGETA BOT*" : "📷 Imagen " + (i + 1) + "/" + encontradas.length
          }, { quoted: m })

          enviadas++
          await new Promise(r => setTimeout(r, 700))
        } catch (e) {
          console.log("Error mandando pin " + i + ":", e.message)
        }
      }

      console.log("Enviadas:", enviadas)
      if (enviadas === 0) {
        await sock.sendMessage(jid, { text: "❌ Encontré los links pero WhatsApp no me dejó descargar las fotos. Intenta de nuevo con *.pin goku*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "✅ Listo! Te mandé " + enviadas + " imágenes de *" + busqueda + "* 📌" }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error pin:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error buscando. Intenta de nuevo." }, { quoted: m })
    }
  }
}