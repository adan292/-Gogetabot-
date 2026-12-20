export default {
  name: "pin",
  alias: ["pinterest", "pinterestimg"],
  category: "dl",
  desc: "Busca 10 imágenes y las envía en álbum",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const busqueda = args.join(" ").trim()

      if (!busqueda) {
        await sock.sendMessage(jid, { text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin Gogeta*" }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: `🔍 Buscando *${busqueda}*...` }, { quoted: m })

      const headersApi = {
        "User-Agent": "GogetaBot/4.5.0 (WhatsApp Bot; Node.js)"
      }

      let encontradas = []

      // 1. Danbooru (Anime) - Solo imágenes seguras (g / s)
      try {
        const tag = busqueda.toLowerCase().replace(/\s+/g, "_")
        const urlDanbooru = `https://donmai.us{encodeURIComponent(tag)}+rating:g,s&limit=20&random=true`
        const res = await fetch(urlDanbooru, { headers: headersApi })
        
        if (res.ok) {
          const posts = await res.json()
          if (Array.isArray(posts)) {
            for (const p of posts) {
              if (p.file_ext === "mp4" || p.file_ext === "zip") continue
              const imgUrl = p.large_file_url || p.file_url
              if (imgUrl) encontradas.push(imgUrl)
            }
          }
        }
      } catch (e) {
        console.log("Error Danbooru:", e.message)
      }

      // 2. Openverse (Respaldo general)
      if (encontradas.length < 10) {
        try {
          const urlOpenverse = `https://openverse.org{encodeURIComponent(busqueda)}&page_size=20&mature=false`
          const res2 = await fetch(urlOpenverse, { headers: headersApi })
          
          if (res2.ok) {
            const data = await res2.json()
            if (Array.isArray(data.results)) {
              for (const r of data.results) {
                if (r.url && !r.url.endsWith(".svg")) {
                  encontradas.push(r.url)
                }
              }
            }
          }
        } catch (e) {
          console.log("Error Openverse:", e.message)
        }
      }

      // 3. Wikimedia Commons (Respaldo)
      if (encontradas.length < 10) {
        try {
          const urlWiki = `https://wikimedia.org{encodeURIComponent(busqueda)}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url&iiurlwidth=800&origin=*`
          const res3 = await fetch(urlWiki, { headers: headersApi })
          
          if (res3.ok) {
            const data3 = await res3.json()
            const pages = data3.query?.pages || {}
            for (const key in pages) {
              const url = pages[key].imageinfo?.[0]?.thumburl || pages[key].imageinfo?.[0]?.url
              if (url && !url.endsWith(".svg")) {
                encontradas.push(url)
              }
            }
          }
        } catch (e) {
          console.log("Error Wikimedia:", e.message)
        }
      }

      encontradas = [...new Set(encontradas)]
        .filter(u => typeof u === "string" && u.startsWith("https://"))
        .slice(0, 10)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: `❌ No encontré imágenes de *${busqueda}*.` }, { quoted: m })
        return
      }

      // Descargar todas las imágenes en paralelo para armar el álbum rápido
      const descargas = await Promise.all(
        encontradas.map(async (original) => {
          try {
            const urlProxy = `https://wsrv.nl{encodeURIComponent(original)}&output=jpg&q=85`
            const imgRes = await fetch(urlProxy, {
              headers: headersApi,
              signal: AbortSignal.timeout(15000)
            })
            if (!imgRes.ok) return null
            const buffer = Buffer.from(await imgRes.arrayBuffer())
            return buffer.length >= 5000 ? buffer : null
          } catch {
            return null
          }
        })
      )

      const buffersValidos = descargas.filter(Boolean)

      if (buffersValidos.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No pude descargar las imágenes, intenta de nuevo." }, { quoted: m })
        return
      }

      // Preparar estructura del álbum (solo la primera lleva caption)
      const mediaAlbum = buffersValidos.map((buffer, index) => ({
        image: buffer,
        ...(index === 0 && {
          caption: `📌 *Resultados para:* ${busqueda}\n📷 *Total:* ${buffersValidos.length} imágenes\n\n👑 *GOGETA BOT*`
        })
      }))

      // Enviar como álbum si está disponible en tu versión de Baileys
      if (typeof sock.sendAlbumMessage === "function" && mediaAlbum.length > 1) {
        await sock.sendAlbumMessage(jid, mediaAlbum, { quoted: m })
      } else {
        // Respaldo individual si solo hay 1 imagen o sendAlbumMessage no existe
        for (let i = 0; i < mediaAlbum.length; i++) {
          await sock.sendMessage(jid, mediaAlbum[i], { quoted: m })
          await new Promise(r => setTimeout(r, 600))
        }
      }

      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error general pin:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error al buscar o enviar el álbum." }, { quoted: m })
    }
  }
}
