import fs from "fs"
import path from "path"

export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const CANAL = "https://whatsapp.com/channel/0029Vb7OVMwJf05bKntqZx1G"

    const hora = new Date().toLocaleTimeString("es-VE", { timeZone: "America/Caracas", hour: "2-digit", minute: "2-digit", hour12: true })
    const fecha = new Date().toLocaleDateString("es-VE", { timeZone: "America/Caracas", day: "2-digit", month: "long", year: "numeric" })
    const horaNum = parseInt(new Date().toLocaleString("es-VE", { timeZone: "America/Caracas", hour: "numeric", hour12: false }).split(",")[1] || "12")
    let saludo = "Buenas noches"
    if (horaNum >= 6 && horaNum < 12) saludo = "Buenos días"
    else if (horaNum >= 12 && horaNum < 19) saludo = "Buenas tardes"

    const totalCmds = new Set([...comandos.values()].map(c => c.name)).size

    const categorias = {}
    for (const cmd of comandos.values()) {
      if (!cmd || !cmd.name) continue
      const cat = (cmd.category || "otros").toLowerCase()
      if (!categorias[cat]) categorias[cat] = new Set()
      categorias[cat].add(cmd.name)
    }

    const iconos = {
      general: "🌐",
      ia: "🤖",
      subbot: "⚡",
      grupo: "👥",
      fun: "🎮",
      descargas: "📥",
      dl: "📥",
      admin: "🛡️",
      owner: "👑",
      otros: "✨"
    }

    const nombresBonitos = {
      general: "GENERAL",
      ia: "IA GOGETA",
      subbot: "SUB-BOTS",
      grupo: "GRUPO",
      fun: "DIVERSIÓN",
      descargas: "DESCARGAS",
      dl: "DESCARGAS",
      admin: "ADMINISTRACIÓN",
      owner: "DUEÑO",
      otros: "OTROS"
    }

    let lista = ""
    for (const cat of Object.keys(categorias)) {
      const icono = iconos[cat] || "✨"
      const titulo = nombresBonitos[cat] || cat.toUpperCase()
      const cmds = [...categorias[cat]]
      lista += "  " + icono + " ──〔 " + titulo + " 〕── " + icono + "\n"
      for (let i = 0; i < cmds.length; i += 2) {
        const izq = "  ✦ ." + cmds[i]
        const der = cmds[i + 1] ? "✦ ." + cmds[i + 1] : ""
        lista += izq.padEnd(20, " ") + der + "\n"
      }
      lista += "\n"
    }

    const texto =
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  ⚡  𝐆𝐎𝐆𝐄𝐓𝐀 𝐁𝐎𝐓  ⚡  │\n" +
      "│  🔵 𝐒𝐒𝐉 𝐁𝐋𝐔𝐄 𝐌𝐎𝐃𝐄 🔵  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n\n" +
      "  🌙 *" + saludo + ", " + nombre + "*\n" +
      "  ━━━━━━━━━━━━━━━━━━━━\n" +
      "  🕒 *𝐇𝐨𝐫𝐚:* " + hora + "  🇻🇪\n" +
      "  📅 *𝐅𝐞𝐜𝐡𝐚:* " + fecha + "\n" +
      "  🟢 *𝐄𝐬𝐭𝐚𝐝𝐨:* En línea\n" +
      "  📦 *𝐂𝐨𝐦𝐚𝐧𝐝𝐨𝐬:* " + totalCmds + "  •  *𝐏𝐫𝐞𝐟𝐢𝐣𝐨:* [ . ]\n" +
      "  ━━━━━━━━━━━━━━━━━━━━\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  📢 𝐂𝐀𝐍𝐀𝐋 𝐎𝐅𝐈𝐂𝐈𝐀𝐋  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  🔔 *Síguenos para:*\n" +
      "  ┊ 🆕 Nuevos comandos\n" +
      "  ┊ ⚡ Actualizaciones\n" +
      "  ┊ 🎁 Sorteos y eventos\n" +
      "  ┊\n" +
      "  👇 *𝐔𝐍𝐄𝐓𝐄 𝐀𝐐𝐔𝐈* 👇\n" +
      "  " + CANAL + "\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  📜 𝐌𝐄𝐍𝐔 𝐏𝐑𝐈𝐍𝐂𝐈𝐏𝐀𝐋  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n\n" +
      lista +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  ⚡ 𝐒𝐔𝐁-𝐁𝐎𝐓𝐒  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  🤖 *.serbot* + tu número\n" +
      "  🗑️ *.delsubbot* + número\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  🤖 𝐈𝐀 𝐆𝐎𝐆𝐄𝐓𝐀  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "  ✦ *.gogeta* + tu pregunta\n\n" +
      "╭─━─━─━─━─━─━─━─━─━─╮\n" +
      "│  👑 𝐁𝐘 𝐚𝐝𝐚𝐧𝐳𝐱𝟕 👑  │\n" +
      "│  💥 𝐅𝐔𝐒𝐈𝐎𝐍 𝐏𝐄𝐑𝐅𝐄𝐂𝐓𝐀 💥  │\n" +
      "╰─━─━─━─━─━─━─━─━─━─╯\n" +
      "📢 *𝐂𝐀𝐍𝐀𝐋:* " + CANAL + "\n" +
      "━━━━━━━━━━━━━━━━━━━━━\n" +
      "🔥 *Dale con todo, guerrero* 🔥"

    try {
      const rutaBanner = path.resolve("./media/banner.jpg")
      const rutaPing = path.resolve("./media/ping.jpg")
      let buffer = null
      if (fs.existsSync(rutaBanner)) buffer = fs.readFileSync(rutaBanner)
      else if (fs.existsSync(rutaPing)) buffer = fs.readFileSync(rutaPing)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", { headers: { "User-Agent": "Mozilla/5.0" } })
        buffer = Buffer.from(await res.arrayBuffer())
      }
      await sock.sendMessage(jid, { image: buffer, caption: texto }, { quoted: m })
    } catch (e) {
      console.log("Banner menu falló:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}