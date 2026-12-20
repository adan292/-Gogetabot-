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
          text: "⚠️ *Escribe qué quieres buscar:*\n\nEj: *.pin goku ultra instinto*\nEj: *.pin chicas anime*\nEj: *.pin carros deportivos*"
        }, { quoted: m })
        return
      }

      await sock.sendMessage(jid, { react: { text: "📌", key: m.key } })
      await sock.sendMessage(jid, { text: "🔍 Buscando en Pinterest * " + busqueda + "*...\nTe mando 10 imágenes 📌" }, { quoted: m })

      // Buscar en Pinterest
      const urlSearch = "https://www.pinterest.com/search/pins/?q=" + encodeURIComponent(busqueda)
      const res = await fetch(urlSearch, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8"
        }
      })
      const html = await res.text()

      // Sacar todas las imagenes de pinimg
      const regex = /https:\/\/i\.pinimg\.com\/[^"'\s\\]+/g
      let encontradas = html.match(regex) || []

      // Limpiar: quitar duplicadas, dejar solo 736x y 564x que son buena calidad, quitar avatares
      encontradas = [...new Set(encontradas)]
        .filter(u => u.includes("/736x/") || u.includes("/564x/") || u.includes("/474x/"))
        .filter(u => !u.includes("avatar"))
        .map(u => u.replace(/\/\d+x\//, "/736x/")) // subir a calidad 736x
        .filter((v, i, a) => a.indexOf(v) === i)
        .slice(0, 10)

      // Si no salieron suficientes, intento 2 con otra forma
      if (encontradas.length < 5) {
        const res2 = await fetch("https://www.pinterest.com/resource/BaseSearchResource/get/?source_url=/search/pins/?q=" + encodeURIComponent(busqueda) + "&data=" + encodeURIComponent(JSON.stringify({ options: { query: busqueda }, context: {} })), {
          headers: { "User-Agent": "Mozilla/5.0" }
        })
        const text2 = await res2.text()
        const regex2 = /https:\/\/i\.pinimg\.com\/[^"'\s\\]+/g
        let mas = text2.match(regex2) || []
        mas = [...new Set(mas)].filter(u => u.includes("/736x/") || u.includes("/564x/")).map(u => u.replace(/\/\d+x\//, "/736x/"))
        encontradas = [...new Set([...encontradas, ...mas])].slice(0, 10)
      }

      if (encontradas.length === 0) {
        await sock.sendMessage(jid, { text: "❌ No encontré imágenes de *" + busqueda + "*. Intenta con otra palabra." }, { quoted: m })
        return
      }

      // Mandar las 10 imagenes una por una
      for (let i = 0; i < encontradas.length; i++) {
        try {
          const imgRes = await fetch(encontradas[i], { headers: { "User-Agent": "Mozilla/5.0" } })
          const buffer = Buffer.from(await imgRes.arrayBuffer())

          await sock.sendMessage(jid, {
            image: buffer,
            caption: i === 0 ? "📌 *" + busqueda + "*\n📷 Imagen " + (i + 1) + "/" + encontradas.length + "\n\n👑 *GOGETA BOT*" : "📷 Imagen " + (i + 1) + "/" + encontradas.length
          }, { quoted: m })

          // Pequeña pausa para que no se trabe WhatsApp
          await new Promise(r => setTimeout(r, 800))
        } catch (e) {
          console.log("Error mandando imagen pin " + i + ":", e.message)
        }
      }

      await sock.sendMessage(jid, { text: "✅ Listo! Te mandé " + encontradas.length + " imágenes de *" + busqueda + "* 📌\n\nBusca otra con *.pin + lo que quieras*" }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error pin:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error buscando en Pinterest. Intenta de nuevo.\n\nError: " + e.message }, { quoted: m })
    }
  }
}