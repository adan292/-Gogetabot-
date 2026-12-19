export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })

    const BANNER = "https://i.imgur.com/3YQZ8Zf.jpeg"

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
      admin: "🛡️",
      owner: "👑",
      otros: "✨"
    }

    let lista = ""
    for (const cat of Object.keys(categorias)) {
      const icono = iconos[cat] || "✨"
      lista += "╭─ " + icono + " *" + cat.toUpperCase() + "* ─╮\n"
      for (const c of categorias[cat]) {
        lista += "│ ✦ ." + c + "\n"
      }
      lista += "╰──────────────╯\n\n"
    }

    const texto =
      "╭━━━━━━━━━━━━━━━━━━╮\n" +
      "┃  ⚡ *GOGETA BOT* ⚡  ┃\n" +
      "┃   *SSJ BLUE MODE*   ┃\n" +
      "╰━━━━━━━━━━━━━━━━━━╯\n\n" +
      "╭─👤 *USUARIO* ─╮\n" +
      "│ Nombre: " + nombre + "\n" +
      "│ Hora: " + hora + "\n" +
      "│ Prefijo: .\n" +
      "│ Bot: Activo ✅\n" +
      "╰─────────────╯\n\n" +
      "╭─📜 *COMANDOS* ─╮\n" +
      "│\n" +
      lista +
      "╰─────────────╯\n\n" +
      "╭─⚡ *SUB-BOTS* ─╮\n" +
      "│ .serbot 584...\n" +
      "│ Conecta tu numero\n" +
      "│ como sub-bot ⚡\n" +
      "╰─────────────╯\n\n" +
      "╭─👑 *CREADOR* ─╮\n" +
      "│ Gogeta Bot\n" +
      "│ by Sakurajima\n" +
      "╰─────────────╯\n\n" +
      "> ✦ Escribe .gogeta + tu pregunta\n" +
      "> ✦ Dale con todo, guerrero 💥"

    await sock.sendMessage(jid, {
      image: { url: BANNER },
      caption: texto,
      contextInfo: {
        externalAdReply: {
          title: "⚡ GOGETA BOT - SSJ BLUE ⚡",
          body: "Hola " + nombre + ", elige tu comando",
          thumbnailUrl: BANNER,
          sourceUrl: "https://wa.me/584123456789",
          mediaType: 1,
          renderLargerThumbnail: true
        }
      }
    }, { quoted: m })
  }
}