export default {
  name: "ship",
  category: "fun",
  async execute(sock, m, { args }) {
    const mencionados = m.message.extendedTextMessage?.contextInfo?.mentionedJid || []
    if (mencionados.length < 2) return sock.sendMessage(m.key.remoteJid, { text: "Etiqueta a 2 personas: .ship @uno @dos" }, { quoted: m })
    const porc = Math.floor(Math.random() * 101)
    await sock.sendMessage(m.key.remoteJid, { text: `💘 Compatibilidad: ${porc}%\n${porc > 70 ? "Son el uno para el otro" : porc > 40 ? "Hay algo ahí..." : "Mejor solo amigos"}` }, { quoted: m })
  }
}