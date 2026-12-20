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
        await sock.sendMessage(jid, { text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin Gogeta*\nEj: *.pin pianos*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando * " + busqueda + "*..." }, { quoted: m })

      let encontradas = []

      // INTENTO 1: Openverse - API libre de fotos, sin key, no bloquea
      try {
        const res = await fetch("https://api.openverse.org/v1/images/?q=" + encodeURIComponent(busqueda) + "&page_size=20", {
          headers: { "User-Agent": "GOGETA-BOT/1.0" }
        })
        const data = await res.json()
        if (data.results) {
          for (const r of data.results) {
            if (r.url) encontradas.push(r.url)
          }
        }
        console.log("Openverse encontro:", encontradas.length)
      } catch (e) { console.log("Error Openverse:", e.message) }

      // INTENTO 2: Danbooru - para anime como Gogeta, Goku, etc. Es la mejor para eso
      if (encontradas.length < 10) {
        try {
          const tag = busqueda.toLowerCase().replace(/ /g, "_")
          const res2 = await fetch("https://danbooru.donmai.us/posts.json?tags=" + encodeURIComponent(tag) + "&limit=20&random=true", {
            headers: { "User-Agent": "GOGETA-BOT/1.0" }
          })
          const posts = await res2.json()
          if (Array.isArray(posts)) {
            for (const p of posts) {
              if (p.file_url) encontradas.push(p.file_url)
              else if (p.large_file_url) encontradas.push(p.large_file_url)
            }
          }
          console.log("Danbooru encontro total:", encontradas.length)
        } catch (e) { console.log("Error Danbooru:", e.message) }
      }

      // INTENTO 3: Wikimedia Commons - para cosas reales como pianos, carros
      if (encontradas.length < 10) {
        try {
          const res3 = await fetch("https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=" + encodeURIComponent(busqueda) + "&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*")
          const data3 = await res3.json()
          const pages = data3.query?.pages || {}
          for (const key in pages) {
            const url = pages[key].imageinfo?.[0]?.thumburl || pages[key].imageinfo?.[0]?.url
            if (url) encontradas.push(url)
          }
          console.log("Wikimedia encontro total:", encontradas.length)
        } catch (e) { console.log("Error Wikimedia:", e.message) }
      }

      encontradas = [...new Set(encontradas)].filter(u => u.startsWith("https://")).slice(0, 10)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*.\n\nPrueba con:\n*.pin goku*\n*.pin dragon ball*\n*.pin piano*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "📌 Encontré " + encontradas.length + " imágenes de *" + busqueda + "*, te las mando..." }, { quoted: m })

      let enviadas = 0
      for (let i = 0; i < encontradas.length; i++) {
        try {
          const imgRes = await fetch(encontradas[i], {
            headers: { "User-Agent": "Mozilla/5.0" },
            signal: AbortSignal.timeout(15000)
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
        } catch (e) {
          console.log("Error mandando pin " + i + ":", e.message)
        }
      }

      if (enviadas === 0) {
        await sock.sendMessage(jid, { text: "❌ Encontré los links pero no pude descargar las fotos. Intenta de nuevo." }, { quoted: m })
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