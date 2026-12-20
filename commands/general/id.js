export default {
  name: "id",
  category: "general",
  async execute(sock, m) {
    const jid = m.key.remoteJid
    const texto =
      "🆔 *TU ID REAL*\n\n" +
      "📱 remoteJid: " + m.key.remoteJid + "\n" +
      "👤 participant: " + (m.key.participant || "no hay") + "\n" +
      "🔄 participantAlt: " + (m.key.participantAlt || "no hay") + "\n" +
      "🔄 remoteJidAlt: " + (m.key.remoteJidAlt || "no hay") + "\n" +
      "📝 pushName: " + (m.pushName || "no hay") + "\n" +
      "🤖 fromMe: " + m.key.fromMe

    await sock.sendMessage(jid, { text: texto }, { quoted: m })
  }
}