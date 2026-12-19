export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })
    const fecha = new Date().toLocaleDateString("es-VE", { day: "2-digit", month: "long", year: "numeric" })

    const BANNER = "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10"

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
      "║  👑 *BY SAKURAJIMA* 👑  ║\n" +
      "║  💥 *FUSIÓN PERFECTA* 💥  ║\n" +
      "╚════════════════════╝\n" +
      "> ✦ Escribe .menu para volver aquí\n" +
      "> ✦ Dale con todo, guerrero 🔥"

    try {
      await sock.sendMessage(jid, {
        image: { url: BANNER },
        caption: texto,
        contextInfo: {
          externalAdReply: {
            title: "⚡ GOGETA BOT - SSJ BLUE ⚡",
            body: "Hola " + nombre + " | " + fecha,
            thumbnailUrl: BANNER,
            sourceUrl: "https://wa.me/584123456789",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
    } catch (e) {
      console.log("Banner falló:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}