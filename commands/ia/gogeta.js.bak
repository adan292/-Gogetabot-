export default {
  name: "gogeta",
  category: "ia",
  alias: ["ia", "chat"],
  async execute(sock, m, { args }) {
    if (!args.length) return sock.sendMessage(m.key.remoteJid, { text: "Pregúntame algo: .gogeta ¿quién es el más fuerte?" }, { quoted: m })

    const pregunta = args.join(" ")
    await sock.sendMessage(m.key.remoteJid, { text: "⚡ Gogeta está pensando..." }, { quoted: m })

    try {
      const prompt = `Eres Gogeta de Dragon Ball, poderoso, confiado, gracioso, hablas como saiyajin, respondes corto y con energía, máximo 3 párrafos. Pregunta: ${pregunta}`
      const res = await fetch("https://text.pollinations.ai/" + encodeURIComponent(prompt) + "?model=openai", {
        headers: { "Accept": "text/plain" }
      })
      const respuesta = await res.text()

      // Si Pollinations devuelve error en JSON, avisa
      if (respuesta.includes('"success":false')) {
        return sock.sendMessage(m.key.remoteJid, { text: "Se me acabó el ki, intenta de nuevo en 10 segundos 😅" }, { quoted: m })
      }

      await sock.sendMessage(m.key.remoteJid, { text: `⚡ *GOGETA:*\n\n${respuesta}` }, { quoted: m })
    } catch (e) {
      console.log(e)
      await sock.sendMessage(m.key.remoteJid, { text: "Se me acabó el ki, intenta de nuevo 😅" }, { quoted: m })
    }
  }
}