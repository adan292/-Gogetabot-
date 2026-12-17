export default {
  name: "dado",
  category: "fun",
  async execute(sock, m) {
    const n = Math.floor(Math.random() * 6) + 1
    await sock.sendMessage(m.key.remoteJid, { text: `🎲 Salió: ${n}` }, { quoted: m })
  }
}