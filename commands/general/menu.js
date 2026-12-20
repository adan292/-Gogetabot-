import fs from "fs"
import path from "path"
import { generateWAMessageFromContent, prepareWAMessageMedia, proto } from "@whiskeysockets/baileys"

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
      general: "🌐", ia: "🤖", subbot: "⚡", grupo: "👥",
      fun: "🎮", descargas: "📥", dl: "📥", admin: "🛡️", owner: "👑", otros: "✨"
    }

    let lista = ""
    for (const cat of Object.keys(categorias)) {
      const icono = iconos[cat] || "✨"
      const cmds = [...categorias[cat]]
      lista += "╭─ " + icono + "  *" + cat.toUpperCase() + "*\n"
      for (let i = 0; i < cmds.length; i += 2) {
        const izq = "✦ ." + cmds[i]
        const der = cmds[i + 1] ? "✦ ." + cmds[i + 1] : ""
        lista += "│  " + izq.padEnd(16, " ") + der + "\n"
      }
      lista += "╰───────────────\n\n"
    }

    const texto =
      "✦・━━━━━━━━━━━━━━━・✦\n" +
      "   ⚡ *GOGETA BOT* ⚡\n" +
      "   🔵 *SSJ BLUE MODE* 🔵\n" +
      "✦・━━━━━━━━━━━━━━━・✦\n\n" +
      "╭─ 👤 *PERFIL* ───────╮\n" +
      "│ " + saludo + " " + nombre + "\n" +
      "│ 🕒 Hora: " + hora + " 🇻🇪\n" +
      "│ 📅 Fecha: " + fecha + "\n" +
      "│ ● En línea  •  Prefijo [ . ]\n" +
      "│ ⚡ Bot Activo ✅\n" +
      "╰─────────────────╯\n\n" +
      "╭─ 📜 *MENÚ PRINCIPAL* ─╮\n" +
      "│\n" +
      lista +
      "╰─────────────────╯\n\n" +
      "╭─ ⚡ *SUB-BOTS* ──────╮\n" +
      "│ ✦ .serbot 584...\n" +
      "│ ✦ .delsubbot 584...\n" +
      "╰─────────────────╯\n\n" +
      "╭─ 🤖 *IA GOGETA* ─────╮\n" +
      "│ .gogeta + pregunta\n" +
      "╰─────────────────╯\n\n" +
      "✦・━━━━━━━━━━━━━━━・✦\n" +
      "   👑 *BY adánzx7* 👑\n" +
      "✦・━━━━━━━━━━━━━━━・✦\n" +
      "👇 *Dale al botón para unirte* 👇"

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

      // Preparar la imagen para el mensaje interactivo
      const media = await prepareWAMessageMedia({ image: buffer }, { upload: sock.waUploadToServer })

      const msg = generateWAMessageFromContent(jid, {
        viewOnceMessage: {
          message: {
            messageContextInfo: {
              deviceListMetadata: {},
              deviceListMetadataVersion: 2
            },
            interactiveMessage: proto.Message.InteractiveMessage.create({
              body: proto.Message.InteractiveMessage.Body.create({ text: texto }),
              footer: proto.Message.InteractiveMessage.Footer.create({ text: "GOGETA BOT - By adánzx7 👑" }),
              header: proto.Message.InteractiveMessage.Header.create({
                title: "⚡ GOGETA BOT ⚡",
                hasMediaAttachment: true,
                ...media
              }),
              nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                buttons: [
                  {
                    name: "cta_url",
                    buttonParamsJson: JSON.stringify({
                      display_text: "📢 UNIRSE AL CANAL",
                      url: CANAL
                    })
                  },
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({
                      display_text: "⚡ VER COMANDOS",
                      id: ".menu"
                    })
                  }
                ]
              })
            })
          }
        }
      }, { quoted: m })

      await sock.relayMessage(jid, msg.message, { messageId: msg.key.id })

    } catch (e) {
      console.log("Botón interactivo falló:", e.message)
      // Fallback: imagen normal + link clicable
      try {
        const rutaBanner = path.resolve("./media/banner.jpg")
        let buffer = fs.existsSync(rutaBanner) ? fs.readFileSync(rutaBanner) : null
        if (buffer) {
          await sock.sendMessage(jid, { image: buffer, caption: texto + "\n\n📢 CANAL: " + CANAL }, { quoted: m })
        } else {
          await sock.sendMessage(jid, { text: texto + "\n\n📢 CANAL: " + CANAL }, { quoted: m })
        }
      } catch {}
    }
  }
}