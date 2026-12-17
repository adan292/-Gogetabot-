export default {
  name: "ping",
  category: "general",
  alias: ["p"],
  async execute(sock, m) {
    await sock.sendMessage(m.key.remoteJid, { text: "Pong ⚡ Gogeta-bot activo" }, { quoted: m })
  }
}