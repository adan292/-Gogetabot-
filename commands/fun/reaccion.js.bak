export default {
  name: "happy",
  alias: ["sad", "angry", "hug", "kiss", "slap", "cry", "dance", "pat", "blush", "laugh", "sleep", "love", "bite", "bonk", "wave", "wink", "poke", "cuddle", "highfive", "kill", "bully", "yeet", "smile", "pout", "smug", "shrug", "nom", "lick", "tickle", "handhold", "cringe", "awoo"],
  category: "fun",
  desc: "Reacciones anime con gifs HD",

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

    async function buscarVideo(cat) {
      try {
        const q = encodeURIComponent("anime " + cat)
        const r = await fetch("https://g.tenor.com/v1/search?q=" + q + "&key=LIVDSRZULELA&limit=10&media_filter=mp4", { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(15000) })
        const d = await r.json()
        if (d?.results?.length > 0) {
          const pick = d.results[Math.floor(Math.random() * d.results.length)]
          // 👇 AQUÍ ESTÁ EL ARREGLO: usar mp4 en HD, no gif borroso
          const url = pick?.media_formats?.mp4?.url || pick?.media_formats?.mediumgif?.url || pick?.media_formats?.gif?.url
          if (url) return url
        }
      } catch (e) { console.log("Tenor falló:", e.message) }
      return null
    }

    try {
      await sock.sendMessage(jid, { react: { text: "✨", key: m.key } })

      const videoUrl = await buscarVideo(comandoNombre)
      if (!videoUrl) throw new Error("Sin video")

      console.log("VIDEO " + comandoNombre + ":", videoUrl)

      const vRes = await fetch(videoUrl, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(20000) })
      if (!vRes.ok) throw new Error("No se pudo bajar video")
      const buffer = Buffer.from(await vRes.arrayBuffer())
      if (buffer.length < 3000) throw new Error("Video muy pequeño")

      let caption = ""
      if (objetivo) caption = "💫 *" + senderName + "* " + frase + " " + objetivo + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"
      else caption = "💫 *" + senderName + "* " + frase + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"

      const mentions = mentioned ? [mentioned] : []

      // 👇 SIN gifPlayback, como video normal en HD - así WhatsApp NO lo pone borroso
      await sock.sendMessage(jid, { video: buffer, mimetype: "video/mp4", caption, mentions }, { quoted: m })

    } catch (e) {
      console.log("Error reaccion " + comandoNombre + ":", e.message)
      await sock.sendMessage(jid, { text: "❌ No encontré gif de *" + comandoNombre + "*, intenta de nuevo." }, { quoted: m })
    }
  }
}