import fs from "fs"
import path from "path"

export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })
    const fecha = new Date().toLocaleDateString("es-VE", { day: "2-digit", month: "long", year: "numeric" })

    const BANNER_URL = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10"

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
      "┃ 🧑 Nombre: " + nombre + "\n" +
      "┃ 🕒 Hora: " + hora + "\n" +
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
      "║  💢 *BY adánzx7* 💢  ║\n" +
      "║  💥 *FUSIÓN PERFECTA* 💥  ║\n" +
      "╚════════════════════╝\n" +
      "> ✦ Escribe .menu para volver aquí\n" +
      "> ✦ Dale con todo, guerrero 🔥"

    // Descargar banner con headers de navegador y mandarlo como buffer
    try {
      const res = await fetch(BANNER_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
          "Referer": "https://www.google.com/"
        }
      })
      if (!res.ok) throw new Error("Status " + res.status)
      const buffer = Buffer.from(await res.arrayBuffer())

      await sock.sendMessage(jid, {
        image: buffer,
        caption: texto
      }, { quoted: m })

    } catch (e) {
      console.log("Banner falló, mando solo texto:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}