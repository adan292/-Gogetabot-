import { commands } from "../../handler.js"

export default {
  name: "menu",
  category: "general",
  desc: "Muestra el menú",
  async execute(sock, m) {
    const porCategoria = {}

    for (const cmd of commands.values()) {
      const cat = cmd.category || "otros"
      if (!porCategoria[cat]) porCategoria[cat] = []
      if (!porCategoria[cat].includes(cmd.name)) porCategoria[cat].push(cmd.name)
    }

    let txt = "⚡ *GOGETA-BOT - MENÚ* ⚡\n\n"
    for (const cat in porCategoria) {
      txt += `*${cat.toUpperCase()}*\n`
      for (const name of porCategoria[cat]) txt += `  • .${name}\n`
      txt += "\n"
    }

    await sock.sendMessage(m.key.remoteJid, {
      video: { url: "https://media.giphy.com/media/3kHGapiBbIMKhgKH2N/giphy.gif" },
      gifPlayback: true,
      caption: txt
    }, { quoted: m })
  }
}