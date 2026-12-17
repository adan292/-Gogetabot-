export default {
  name: "kick",
  category: "admin",
  async execute(sock, m, { args }) {
    const jid = m.message.extendedTextMessage?.contextInfo?.mentionedJid?.[0]
    if (!jid) return sock.sendMessage(m.key.remoteJid, { text: "Etiqueta a alguien" }, { quoted: m })
    await sock.groupParticipantsUpdate(m.key.remoteJid, [jid], "remove")
  }
}