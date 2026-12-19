import fs from "fs"
import path from "path"

export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"

    const hora = new Date().toLocaleTimeString("es-VE", { timeZone: "America/Caracas", hour: "2-digit", minute: "2-digit", hour12: true })
    const fecha = new Date().toLocaleDateString("es-VE", { timeZone: "America/Caracas", day: "2-digit", month: "long", year: "numeric" })
    const horaNum = parseInt(new Date().toLocaleString("es-VE", { timeZone: "America/Caracas", hour: "numeric", hour12: false }).split(",")[1] || "12")
    let saludo = "🌙 Buenas noches"
    if (horaNum >= 6 && horaNum < 12) saludo = "🌅 Buenos días"
    else if (horaNum >= 12 && horaNum < 19) saludo = "☀️ Buenas tardes"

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
      lista += "┏━ " + icono + "  *" + cat.toUpperCase() + "*  ━━┓\n"
      for (const c of categorias[cat]) {
        lista += "┃ ✦  ." + c + "\n"
      }
      lista += "┗━━━━━━━━━━━━━━┛\n\n"
    }

    const texto =
      "╔════════════════════╗\n" +
      "║  ⚡ *GOGETA  BOT* ⚡  ║\n" +
      "║  🔵 *SSJ BLUE MODE* 🔵  ║\n" +
      "╚════════════════════╝\n\n" +
      "┏━ 👤 *PERFIL* ━━━━━┓\n" +
      "┃ " + saludo + " " + nombre + "\n" +
      "┃ 🕒 Hora: " + hora + " 🇻🇪\n" +
      "┃ 📅 Fecha: " + fecha + "\n" +
      "┃ ⚡ Estado: En línea ✅\n" +
      "┃ 🔤 Prefijo: [ . ]\n" +
      "┗━━━━━━━━━━━━━━┛\n\n" +
      "┏━ 📜 *MENÚ DE COMANDOS* ━┓\n" +
      "┃\n" +
      lista +
      "┗━━━━━━━━━━━━━━━━┛\n\n" +
      "┏━ ⚡ *SUB-BOTS* ━━━┓\n" +
      "┃ ✦ .serbot 584...\n" +
      "┃ ✦ .delsubbot 584...\n" +
      "┃ Conecta tu número\n" +
      "┃ y úsalo como bot ⚡\n" +
      "┗━━━━━━━━━━━━━━┛\n\n" +
      "┏━ 🤖 *IA GOGETA* ━━┓\n" +
      "┃ .gogeta + pregunta\n" +
      "┃ Ej: .gogeta quien\n" +
      "┃ es el mas fuerte?\n" +
      "┗━━━━━━━━━━━━━━┛\n\n" +
      "╔════════════════════╗\n" +
      "║  👑 *BY adánzx7* 👑  ║\n" +
      "║  💥 *FUSIÓN PERFECTA* 💥  ║\n" +
      "╚════════════════════╝\n" +
      "> ✦ Escribe .menu para volver aquí\n" +
      "> ✦ Dale con todo, guerrero 🔥"

    // Banner SIN EDITAR - se manda tal cual está el archivo
    try {
      const rutaBanner = path.resolve("./media/banner.jpg")
      const rutaPing = path.resolve("./media/ping.jpg")
      let buffer = null

      if (fs.existsSync(rutaBanner)) buffer = fs.readFileSync(rutaBanner)
      else if (fs.existsSync(rutaPing)) buffer = fs.readFileSync(rutaPing)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", {
          headers: { "User-Agent": "Mozilla/5.0" }
        })
        buffer = Buffer.from(await res.arrayBuffer())
      }

      // Se manda directo, sin canvas, sin dibujar nada encima
      await sock.sendMessage(jid, { image: buffer, caption: texto }, { quoted: m })
    } catch (e) {
      console.log("Banner menu falló:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}