import fs from "fs"
import path from "path"
import { createCanvas, loadImage } from "@napi-rs/canvas"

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

    // Agrupar comandos
    const categorias = {}
    for (const cmd of comandos.values()) {
      if (!cmd || !cmd.name) continue
      const cat = (cmd.category || "otros").toLowerCase()
      if (!categorias[cat]) categorias[cat] = []
      if (!categorias[cat].includes(cmd.name)) categorias[cat].push(cmd.name)
    }

    const iconos = { general: "🌐", ia: "🤖", subbot: "⚡", grupo: "👥", fun: "🎮", descargas: "📥", admin: "🛡️", owner: "👑", otros: "✨" }

    let listaTexto = ""
    for (const cat of Object.keys(categorias)) {
      const icono = iconos[cat] || "✨"
      listaTexto += "┏━ " + icono + "  " + cat.toUpperCase() + "  ━━┓\n"
      for (const c of categorias[cat]) listaTexto += "┃ ✦  ." + c + "\n"
      listaTexto += "┗━━━━━━━━━━━━━━┛\n\n"
    }

    const texto =
      "╔════════════════════╗\n" +
      "║  ⚡ GOGETA BOT ⚡  ║\n" +
      "║  🔵 SSJ BLUE MODE 🔵  ║\n" +
      "╚════════════════════╝\n\n" +
      saludo + " " + nombre + "\n" +
      "🕒 " + hora + " 🇻🇪  •  📅 " + fecha + "\n\n" +
      listaTexto +
      "⚡ SUB-BOTS: .serbot 584...\n" +
      "🤖 IA: .gogeta + pregunta\n\n" +
      "👑 BY adánzx7 👑"

    // ===== IMAGEN DECORADA =====
    try {
      let bufferOriginal = null
      const rutaBanner = path.resolve("./media/banner.jpg")
      const rutaPing = path.resolve("./media/ping.jpg")
      if (fs.existsSync(rutaBanner)) bufferOriginal = fs.readFileSync(rutaBanner)
      else if (fs.existsSync(rutaPing)) bufferOriginal = fs.readFileSync(rutaPing)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", { headers: { "User-Agent": "Mozilla/5.0" } })
        bufferOriginal = Buffer.from(await res.arrayBuffer())
      }

      const img = await loadImage(bufferOriginal)
      const W = 1080, H = 1350
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      // Foto de fondo (arriba grande)
      ctx.drawImage(img, 0, 0, W, 550)

      // Degradado de foto a negro
      const grad = ctx.createLinearGradient(0, 350, 0, 650)
      grad.addColorStop(0, "rgba(0,0,0,0)")
      grad.addColorStop(1, "rgba(5,5,15,1)")
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, 650)

      // Fondo abajo
      ctx.fillStyle = "#05050F"
      ctx.fillRect(0, 550, W, H - 550)

      // Borde exterior
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 6
      ctx.strokeRect(8, 8, W - 16, H - 16)

      // ===== TÍTULO SOBRE LA FOTO =====
      ctx.textAlign = "center"
      ctx.shadowColor = "#00BFFF"
      ctx.shadowBlur = 25
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "900 72px Sans"
      ctx.fillText("⚡ GOGETA BOT ⚡", W / 2, 110)
      ctx.shadowBlur = 0

      ctx.fillStyle = "#00BFFF"
      ctx.font = "900 34px Sans"
      ctx.fillText("🔵  SSJ BLUE MODE  🔵", W / 2, 160)

      // Badge de creador sobre foto
      ctx.fillStyle = "rgba(0,0,0,0.7)"
      ctx.beginPath()
      ctx.roundRect(W / 2 - 220, 195, 440, 48, 24)
      ctx.fill()
      ctx.strokeStyle = "#FFD700"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(W / 2 - 220, 195, 440, 48, 24)
      ctx.stroke()
      ctx.fillStyle = "#FFD700"
      ctx.font = "bold 28px Sans"
      ctx.fillText("👑  BY adánzx7  👑", W / 2, 228)

      // ===== PANEL PERFIL =====
      const panelY = 300
      ctx.fillStyle = "rgba(0,0,0,0.75)"
      ctx.beginPath()
      ctx.roundRect(60, panelY, 960, 150, 24)
      ctx.fill()
      ctx.strokeStyle = "rgba(0,191,255,0.8)"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(60, panelY, 960, 150, 24)
      ctx.stroke()

      ctx.textAlign = "left"
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "bold 32px Sans"
      ctx.fillText(saludo + "  " + nombre, 100, panelY + 50)
      ctx.fillStyle = "#00BFFF"
      ctx.font = "28px Sans"
      ctx.fillText("🕒 " + hora + "  🇻🇪   •   📅 " + fecha, 100, panelY + 95)
      ctx.fillStyle = "#00FF7F"
      ctx.font = "bold 24px Sans"
      ctx.fillText("●  EN LÍNEA  •  PREFIJO [ . ]  •  BOT ACTIVO ✅", 100, panelY + 130)

      // ===== COMANDOS =====
      let y = 520
      ctx.fillStyle = "#FFD700"
      ctx.font = "900 36px Sans"
      ctx.textAlign = "center"
      ctx.fillText("—  📜  MENÚ DE COMANDOS  📜  —", W / 2, y)
      y += 20

      ctx.textAlign = "left"
      for (const cat of Object.keys(categorias)) {
        y += 45
        const icono = iconos[cat] || "✨"
        // Cajita de categoría
        ctx.fillStyle = "rgba(0,191,255,0.15)"
        ctx.beginPath()
        ctx.roundRect(60, y - 32, 960, 52, 14)
        ctx.fill()
        ctx.fillStyle = "#00BFFF"
        ctx.font = "900 30px Sans"
        ctx.fillText(icono + "  " + cat.toUpperCase(), 90, y + 4)

        y += 45
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "28px Sans"
        // Comandos en 2 columnas
        const cmds = categorias[cat]
        for (let i = 0; i < cmds.length; i += 2) {
          const izq = "✦ ." + cmds[i]
          const der = cmds[i + 1] ? "✦ ." + cmds[i + 1] : ""
          ctx.fillText(izq, 90, y)
          if (der) ctx.fillText(der, 580, y)
          y += 38
        }
        y += 10
        // Si ya es muy largo, cortar para que no se salga
        if (y > 1150) break
      }

      // ===== FOOTER =====
      ctx.textAlign = "center"
      ctx.fillStyle = "rgba(255,215,0,0.15)"
      ctx.beginPath()
      ctx.roundRect(60, 1180, 960, 90, 20)
      ctx.fill()
      ctx.fillStyle = "#FFD700"
      ctx.font = "bold 28px Sans"
      ctx.fillText("⚡ .serbot 584...  •  🤖 .gogeta + pregunta", W / 2, 1212)
      ctx.fillStyle = "rgba(255,255,255,0.7)"
      ctx.font = "24px Sans"
      ctx.fillText("Dale con todo, guerrero 💥  •  Fusión Perfecta", W / 2, 1245)
      ctx.fillStyle = "#FFD700"
      ctx.font = "900 26px Sans"
      ctx.fillText("👑  CREADOR: adánzx7  👑", W / 2, 1310)

      const buffer = await canvas.encode("jpeg")
      await sock.sendMessage(jid, { image: Buffer.from(buffer), caption: texto }, { quoted: m })

    } catch (e) {
      console.log("Error menu imagen:", e.message)
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}