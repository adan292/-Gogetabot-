export default {
  name: "meme",
  category: "fun",
  async execute(sock, m) {
    const res = await fetch("https://meme-api.com/gimme")
    const data = await res.json()
    await sock.sendMessage(m.key.remoteJid, { image: { url: data.url }, caption: data.title }, { quoted: m })
  }
}