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
      video: { url: "https://media.giphy.com/media/3kHGapiBbIMKhgKH2N/giphy.gif" },
      gifPlayback: true,
      caption: txt
    }, { quoted: m })
  }
}