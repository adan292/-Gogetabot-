import fs from "fs"

export default {
  name: "menu",
  category: "general",
  async execute(sock, m) {
    let txt = "⚡ *GOGETA-BOT - MENÚ* ⚡\n\n"
    for (const cat of fs.readdirSync("./commands")) {
      if (!fs.statSync(`./commands/${cat}`).isDirectory()) continue
      txt += `*${cat.toUpperCase()}*\n`
      for (const f of fs.readdirSync(`./commands/${cat}`)) {
        if (f.endsWith(".js")) txt += `  • .${f.replace(".js","")}\n`
      }
      txt += "\n"
    }
    await sock.sendMessage(m.key.remoteJid, {
      video: { url: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQmCqHW9ApmjJM6OqZdan3mqO_1q2jTgR9Gve7iEwMCTQ&s=10" },
      gifPlayback: true,
      caption: txt
    }, { quoted: m })
  }
}