export default {
  name: "pin",
  alias: ["pinterest", "pinterestimg"],
  category: "dl",
  desc: "Busca 10 imágenes en Pinterest",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid
      const busqueda = args.join(" ")

      if (!busqueda) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin pianos*\nEj: *.pin goku ultra instinto*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando * " + busqueda + "*..." }, { quoted: m })

      let encontradas = []

      // INTENTO 1: Bing Images (el que más funciona)
      try {
        const bingUrl = "https://www.bing.com/images/search?q=" + encodeURIComponent(busqueda + " pinterest") + "&form=HDRSC2"
        const res = await fetch(bingUrl, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
          }
        })
        const html = await res.text()
        const regex = /"murl":"(https:\/\/[^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/g
        let match
        while ((match = regex.exec(html)) !== null) {
          encontradas.push(match[1])
        }
      } catch (e) { console.log("Error Bing:", e.message) }

      // INTENTO 2: Si Bing dio poco, usar Pinterest por proxy
      if (encontradas.length < 10) {
        try {
          const proxyUrl = "https://api.allorigins.win/raw?url=" + encodeURIComponent("https://www.pinterest.com/search/pins/?q=" + encodeURIComponent(busqueda))
          const res2 = await fetch(proxyUrl, { headers: { "User-Agent": "Mozilla/5.0" } })
          const html2 = await res2.text()
          const regex2 = /https:\/\/i\.pinimg\.com\/[^"'\s\\]+/g
          let mas = html2.match(regex2) || []
          mas = mas.filter(u => u.includes("/736x/") || u.includes("/564x/")).map(u => u.replace(/\/\d+x\//, "/736x/"))
          encontradas = [...encontradas, ...mas]
        } catch (e) { console.log("Error Pinterest proxy:", e.message) }
      }

      // Limpiar duplicadas y links malos
      encontradas = [...new Set(encontradas)]
        .filter(u => u.startsWith("https://") && !u.includes("bing.com") && !u.includes("logo") && !u.includes("avatar"))
        .slice(0, 10)

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*. Intenta con otra palabra, ej: *.pin piano* sin S." }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { text: "📌 Encontré " + encontradas.length + " imágenes de *" + busqueda + "*, te las mando..." }, { quoted: m })

      let enviadas = 0
      for (let i = 0; i < encontradas.length; i++) {
        try {
          const imgRes = await fetch(encontradas[i], {
            headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
            signal: AbortSignal.timeout(10000)
          })
          if (!imgRes.ok) continue
          const buffer = Buffer.from(await imgRes.arrayBuffer())
          if (buffer.length < 5000) continue // muy chiquita, la salto

          await sock.sendMessage(jid, {
            image: buffer,
            caption: i === 0 ? "📌 *" + busqueda + "*\n📷 Imagen " + (i + 1) + "/" + encontradas.length + "\n\n👑 *GOGETA BOT*" : "📷 Imagen " + (i + 1) + "/" + encontradas.length
          }, { quoted: m })

          enviadas++
          await new Promise(r => setTimeout(r, 800))
        } catch (e) {
          console.log("Error mandando imagen pin " + i + ":", e.message)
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
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error buscando. Intenta de nuevo.\n\nError: " + e.message }, { quoted: m })
    }
  }
}