export default {
  name: "gogeta",
  category: "ia",
  alias: ["ia", "chat"],
  async execute(sock, m, { args }) {
    if (!args.length) return sock.sendMessage(m.key.remoteJid, { text: "Pregúntame algo: .gogeta ¿quién es Goku?" }, { quoted: m })
    const pregunta = args.join(" ")
    // Aquí conectas tu API de IA (OpenAI, Groq, Gemini)
    await sock.sendMessage(m.key.remoteJid, { text: `⚡ Gogeta dice:\n\nRecibí tu pregunta: "${pregunta}"\n\nConecta tu API de IA en este archivo para responder de verdad.` }, { quoted: m })
  }
}