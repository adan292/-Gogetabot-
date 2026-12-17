import fs from "fs"
import path from "path"

export default {
  name: "menu",
  category: "general",
  async execute(sock, m) {
    let txt = "⚡ *GOGETA-BOT - MENÚ* ⚡\n\n"
    for (const cat of fs.readdirSync("./commands")) {
      txt += `*${cat.toUpperCase()}*\n`
      for (const f of fs.readdirSync(`./commands/${cat}`)) {
        txt += `  • .${f.replace(".js","")}\n`
      }
      txt += "\n"
    }
    await sock.sendMessage(m.key.remoteJid, { text: txt }, { quoted: m })
  }
}