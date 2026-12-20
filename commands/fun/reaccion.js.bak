export default {
  name: "happy",
  alias: ["sad", "angry", "hug", "kiss", "slap", "cry", "dance", "pat", "blush", "laugh", "sleep", "love", "bite", "bonk", "wave", "wink", "poke", "cuddle", "highfive", "kill", "bully", "yeet", "smile", "pout", "smug", "shrug", "nom", "lick", "tickle", "handhold", "cringe", "awoo"],
  category: "fun",
  desc: "Reacciones anime con gifs",

  async execute(sock, m, { comandoNombre, args }) {
    const jid = m.key.remoteJid
    const senderName = m.pushName || "Alguien"

    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || m.message?.extendedTextMessage?.contextInfo?.participant || null
    const quotedName = m.message?.extendedTextMessage?.contextInfo?.pushName || null

    let objetivo = ""
    if (mentioned) objetivo = "@" + mentioned.split("@")[0]
    else if (quotedName) objetivo = "*" + quotedName + "*"
    else if (args[0] && args[0].startsWith("@")) objetivo = args[0]

    const textos = {
      happy: ["está feliz", "está super feliz"],
      sad: ["está triste", "está deprimido"],
      angry: ["está enojado", "está furioso"],
      hug: ["abrazó a", "le dio un abrazo a"],
      kiss: ["besó a", "le dio un beso a"],
      slap: ["cacheteó a", "le dio una cachetada a"],
      cry: ["está llorando", "llora por"],
      dance: ["está bailando", "baila con"],
      pat: ["acarició a", "le hizo pat pat a"],
      blush: ["se sonrojó", "se puso rojo por"],
      laugh: ["se ríe de", "se está cagando de risa de"],
      sleep: ["se durmió", "se fue a dormir"],
      love: ["ama a", "está enamorado de"],
      bite: ["mordió a", "le dio una mordida a"],
      bonk: ["le dio un bonk a", "golpeó a"],
      wave: ["saluda a", "le dice hola a"],
      wink: ["le guiñó el ojo a", "le hizo wink a"],
      poke: ["picó a", "molesta a"],
      cuddle: ["abrazó fuerte a", "se acurrucó con"],
      highfive: ["chocó los cinco con", "le dio high five a"],
      kill: ["mató a", "asesinó a"],
      bully: ["molesta a", "bullea a"],
      yeet: ["lanzó a", "aventó a"],
      smile: ["sonríe por", "sonríe a"],
      pout: ["hace puchero por", "está enojado con"],
      smug: ["se cree la verga", "sonríe con maldad"],
      shrug: ["se encoge de hombros", "no sabe qué decir"],
      nom: ["se come a", "muerde rico a"],
      lick: ["lamió a", "le dio una lamida a"],
      tickle: ["le hace cosquillas a", "molesta con cosquillas a"],
      handhold: ["tomó de la mano a", "va de la mano con"],
      cringe: ["le dio cringe", "se sintió incómodo por"],
      awoo: ["hace awoo", "aulla por"]
    }

    const accion = textos[comandoNombre] || ["hace"]
    const frase = accion[Math.floor(Math.random() * accion.length)]
    const categoria = comandoNombre

    // 🔄 Función para buscar gif con 3 APIs de respaldo
    async function buscarGif(cat) {
      // 1. Intento: nekos.best - la más estable
      try {
        const r1 = await fetch("https://nekos.best/api/v2/" + cat, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000) })
        const d1 = await r1.json()
        if (d1?.results?.[0]?.url) return d1.results[0].url
      } catch (e) { console.log("nekos.best falló:", e.message) }

      // 2. Intento: waifu.pics
      try {
        const r2 = await fetch("https://api.waifu.pics/sfw/" + cat, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000) })
        const d2 = await r2.json()
        if (d2?.url) return d2.url
      } catch (e) { console.log("waifu.pics falló:", e.message) }

      // 3. Intento: waifu.im
      try {
        const r3 = await fetch("https://api.waifu.im/search?included_tags=" + cat, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(10000) })
        const d3 = await r3.json()
        if (d3?.images?.[0]?.url) return d3.images[0].url
      } catch (e) { console.log("waifu.im falló:", e.message) }

      return null
    }

    try {
      await sock.sendMessage(jid, { react: { text: "✨", key: m.key } })

      const gifUrl = await buscarGif(categoria)
      if (!gifUrl) throw new Error("Sin gif en las 3 APIs")

      console.log("GIF " + categoria + ":", gifUrl)

      const imgRes = await fetch(gifUrl, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) })
      if (!imgRes.ok) throw new Error("No se pudo bajar gif")
      const buffer = Buffer.from(await imgRes.arrayBuffer())
      if (buffer.length < 3000) throw new Error("Gif muy pequeño")

      let caption = ""
      if (objetivo) caption = "💫 *" + senderName + "* " + frase + " " + objetivo + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"
      else caption = "💫 *" + senderName + "* " + frase + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"

      const mentions = mentioned ? [mentioned] : []

      // Si es gif, lo manda como video para que se mueva
      if (gifUrl.endsWith(".gif")) {
        await sock.sendMessage(jid, { video: buffer, gifPlayback: true, caption, mentions }, { quoted: m })
      } else {
        await sock.sendMessage(jid, { image: buffer, caption, mentions }, { quoted: m })
      }

    } catch (e) {
      console.log("Error reaccion " + comandoNombre + ":", e.message)
      await sock.sendMessage(jid, { text: "❌ No encontré gif de *" + comandoNombre + "*, intenta de nuevo.\n\nError: " + e.message }, { quoted: m })
    }
  }
}