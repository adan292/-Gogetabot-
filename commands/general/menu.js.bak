import fs from "fs"

export default {
  name: "menu",
  category: "general",
  async execute(sock, m) {
    await sock.sendMessage(m.key.remoteJid, {
      image: fs.readFileSync("./assets/banner.jpg"),
      caption: "⚡ *GOGETA-BOT - MENÚ* ⚡\n\n• .ping\n• .dado\n• .ship\n• .meme\n• .play\n• .tiktok\n• .gogeta"
    }, { quoted: m })
  }
}