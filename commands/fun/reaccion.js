export default {
  name: "happy",
  alias: ["sad", "angry", "hug", "kiss", "slap", "cry", "dance", "pat", "blush", "laugh", "sleep", "love", "bite", "bonk", "wave", "wink", "poke", "cuddle", "highfive", "kill", "bully", "yeet", "smile", "pout", "smug", "shrug", "nom", "lick", "tickle", "handhold", "cringe", "awoo"],
  category: "fun",
  desc: "Reacciones anime con gifs",

  async execute(sock, m, { comandoNombre, texto, args }) {
    const jid = m.key.remoteJid
    const senderName = m.pushName || "Alguien"

    // Si respondes a alguien o lo mencionas, lo agarra como objetivo
    const mentioned = m.message?.extendedTextMessage?.contextInfo?.mentionedJid?.[0] || m.message?.extendedTextMessage?.contextInfo?.participant || null
    const quotedName = m.message?.extendedTextMessage?.contextInfo?.pushName || null

    let objetivo = ""
    if (mentioned) {
      objetivo = "@" + mentioned.split("@")[0]
    } else if (quotedName) {
      objetivo = "*" + quotedName + "*"
    } else if (args[0] && args[0].startsWith("@")) {
      objetivo = args[0]
    }

    // Textos por reacción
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

    // Mapear a la API de waifu.pics
    const apiMap = {
      happy: "happy", sad: "sad", angry: "angry", hug: "hug", kiss: "kiss",
      slap: "slap", cry: "cry", dance: "dance", pat: "pat", blush: "blush",
      laugh: "laugh", sleep: "sleep", love: "love", bite: "bite", bonk: "bonk",
      wave: "wave", wink: "wink", poke: "poke", cuddle: "cuddle",
      highfive: "highfive", kill: "kill", bully: "bully", yeet: "yeet",
      smile: "smile", pout: "pout", smug: "smug", shrug: "shrug",
      nom: "nom", lick: "lick", tickle: "tickle", handhold: "handhold",
      cringe: "cringe", awoo: "awoo"
    }

    const categoria = apiMap[comandoNombre] || "happy"

    try {
      await sock.sendMessage(jid, { react: { text: "✨", key: m.key } })

      const res = await fetch("https://api.waifu.pics/sfw/" + categoria)
      const data = await res.json()
      if (!data.url) throw new Error("Sin gif")

      const imgRes = await fetch(data.url)
      const buffer = Buffer.from(await imgRes.arrayBuffer())

      let caption = ""
      if (objetivo) {
        caption = "💫 *" + senderName + "* " + frase + " " + objetivo + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"
      } else {
        caption = "💫 *" + senderName + "* " + frase + " 💫\n\n✦ *" + comandoNombre.toUpperCase() + "* ✦\n👑 *GOGETA BOT*"
      }

      const mentions = mentioned ? [mentioned] : []
      await sock.sendMessage(jid, { image: buffer, caption, mentions }, { quoted: m })

    } catch (e) {
      console.log("Error reaccion " + comandoNombre + ":", e.message)
      await sock.sendMessage(jid, { text: "❌ No encontré gif de *" + comandoNombre + "*, intenta de nuevo." }, { quoted: m })
    }
  }
}