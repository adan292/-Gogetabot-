import os from "os"
import fs from "fs"
import path from "path"
import { createCanvas, loadImage } from "@napi-rs/canvas"

export default {
  name: "ping",
  category: "general",
  alias: ["speed", "estado", "info", "system"],

  async execute(sock, m) {
    const jid = m.key.remoteJid
    const inicio = Date.now()

    const cpus = os.cpus()
    const cpuModelo = (cpus[0]?.model || "Desconocido").replace("Intel(R)", "").replace("AMD", "").trim().slice(0, 28)
    const cpuNucleos = cpus.length
    const cpuUso = cpus.map(c => {
      const total = Object.values(c.times).reduce((a, b) => a + b, 0)
      return ((total - c.times.idle) / total * 100)
    })
    const cpuPromedio = parseFloat((cpuUso.reduce((a, b) => a + b, 0) / cpuUso.length).toFixed(1))

    const ramTotal = parseFloat((os.totalmem() / 1024 / 1024 / 1024).toFixed(2))
    const ramLibre = parseFloat((os.freemem() / 1024 / 1024 / 1024).toFixed(2))
    const ramUsada = parseFloat((ramTotal - ramLibre).toFixed(2))
    const ramPorcentaje = parseFloat(((ramUsada / ramTotal) * 100).toFixed(1))

    let discoTotal = 0, discoLibre = 0, discoUsado = 0, discoPorcentaje = 0
    try {
      const stats = fs.statfsSync("./")
      const total = stats.blocks * stats.bsize
      const libre = stats.bfree * stats.bsize
      const usado = total - libre
      discoTotal = parseFloat((total / 1024 / 1024 / 1024).toFixed(2))
      discoLibre = parseFloat((libre / 1024 / 1024 / 1024).toFixed(2))
      discoUsado = parseFloat((usado / 1024 / 1024 / 1024).toFixed(2))
      discoPorcentaje = parseFloat(((usado / total) * 100).toFixed(1))
    } catch {}

    const uptimeSeg = os.uptime()
    const uptime = Math.floor(uptimeSeg / 3600) + "h " + Math.floor((uptimeSeg % 3600) / 60) + "m"
    const plataforma = os.platform() + " " + os.arch()
    const nodeVersion = process.version
    const procesoMemoria = (process.memoryUsage().rss / 1024 / 1024).toFixed(0) + " MB"
    const hora = new Date().toLocaleTimeString("es-VE", { timeZone: "America/Caracas", hour: "2-digit", minute: "2-digit", hour12: true })
    const ping = Date.now() - inicio
    const estado = ping < 100 ? "Ultra rápida ⚡" : ping < 300 ? "Rápida ✅" : "Lenta 🐢"

    const textoCaption =
      "🏓 Ping: " + ping + " ms - " + estado + "\n" +
      "🖥️ CPU: " + cpuPromedio + "% | " + cpuNucleos + " nucleos\n" +
      "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)\n" +
      "💾 Disco: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)\n" +
      "⏱️ Uptime: " + uptime + " | 🕒 " + hora + " 🇻🇪\n" +
      "👑 Creador: adánzx7"

    let bufferOriginal = null
    const rutaPing = path.resolve("./media/ping.jpg")
    const rutaBanner = path.resolve("./media/banner.jpg")
    try {
      if (fs.existsSync(rutaPing)) bufferOriginal = fs.readFileSync(rutaPing)
      else if (fs.existsSync(rutaBanner)) bufferOriginal = fs.readFileSync(rutaBanner)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", { headers: { "User-Agent": "Mozilla/5.0" } })
        bufferOriginal = Buffer.from(await res.arrayBuffer())
      }
    } catch (e) {
      await sock.sendMessage(jid, { text: textoCaption }, { quoted: m })
      return
    }

    try {
      const img = await loadImage(bufferOriginal)
      const W = 1080, H = 1420
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      // Fondo
      ctx.drawImage(img, 0, 0, W, H)
      ctx.fillStyle = "rgba(0,0,0,0.35)"
      ctx.fillRect(0, 0, W, H)

      // Borde exterior azul
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 6
      ctx.strokeRect(8, 8, W - 16, H - 16)

      // ===== HEADER =====
      ctx.textAlign = "center"
      ctx.shadowColor = "#00BFFF"
      ctx.shadowBlur = 20
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "900 58px Sans"
      ctx.fillText("⚡ GOGETA BOT ⚡", W / 2, 95)
      ctx.shadowBlur = 0
      ctx.fillStyle = "#00BFFF"
      ctx.font = "900 32px Sans"
      ctx.fillText("🔵  SSJ BLUE MODE  🔵", W / 2, 140)

      // Helper para cajitas como el preview
      function caja(y, h, bordeColor) {
        ctx.fillStyle = "rgba(0,0,0,0.78)"
        ctx.beginPath()
        ctx.roundRect(50, y, 980, h, 22)
        ctx.fill()
        ctx.strokeStyle = bordeColor
        ctx.lineWidth = 2.5
        ctx.beginPath()
        ctx.roundRect(50, y, 980, h, 22)
        ctx.stroke()
        return y
      }
      function barra(x, y, w, porcentaje, color) {
        ctx.fillStyle = "rgba(255,255,255,0.18)"
        ctx.beginPath()
        ctx.roundRect(x, y, w, 16, 8)
        ctx.fill()
        ctx.fillStyle = color
        if (porcentaje > 0) {
          ctx.beginPath()
          ctx.roundRect(x, y, w * Math.min(porcentaje, 100) / 100, 16, 8)
          ctx.fill()
        }
      }

      ctx.textAlign = "left"

      // ===== VELOCIDAD =====
      let y = 175
      caja(y, 150, "#00FF7F")
      ctx.fillStyle = "#00FF7F"
      ctx.font = "900 30px Sans"
      ctx.fillText("🏓  VELOCIDAD", 90, y + 42)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "bold 38px Sans"
      ctx.fillText(ping + " ms", 90, y + 92)
      ctx.fillStyle = "#00FF7F"
      ctx.font = "bold 28px Sans"
      ctx.fillText("•  " + estado, 280, y + 92)
      ctx.fillStyle = "rgba(255,255,255,0.75)"
      ctx.font = "24px Sans"
      ctx.fillText("⏱️ Uptime: " + uptime + "  •  🕒 " + hora + "  🇻🇪", 90, y + 130)

      // ===== CPU =====
      y = 350
      caja(y, 165, "#00BFFF")
      ctx.fillStyle = "#00BFFF"
      ctx.font = "900 30px Sans"
      ctx.fillText("🖥️  CPU", 90, y + 42)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "28px Sans"
      ctx.fillText(cpuModelo, 90, y + 78)
      ctx.fillStyle = "#00BFFF"
      ctx.font = "bold 30px Sans"
      ctx.fillText(cpuPromedio + "%", 90, y + 118)
      ctx.fillStyle = "rgba(255,255,255,0.8)"
      ctx.font = "24px Sans"
      ctx.fillText(cpuNucleos + " núcleos  •  Uso total", 230, y + 118)
      barra(90, y + 135, 900, cpuPromedio, "#00BFFF")

      // ===== RAM =====
      y = 540
      caja(y, 165, "#FF69B4")
      ctx.fillStyle = "#FF69B4"
      ctx.font = "900 30px Sans"
      ctx.fillText("🧠  RAM", 90, y + 42)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "28px Sans"
      ctx.fillText("Usada: " + ramUsada + " GB  /  Total: " + ramTotal + " GB", 90, y + 78)
      ctx.fillStyle = "#FF69B4"
      ctx.font = "bold 30px Sans"
      ctx.fillText(ramPorcentaje + "%", 90, y + 118)
      ctx.fillStyle = "rgba(255,255,255,0.8)"
      ctx.font = "24px Sans"
      ctx.fillText("Libre: " + ramLibre + " GB  •  Bot: " + procesoMemoria, 230, y + 118)
      barra(90, y + 135, 900, ramPorcentaje, "#FF69B4")

      // ===== DISCO =====
      y = 730
      caja(y, 165, "#FFD700")
      ctx.fillStyle = "#FFD700"
      ctx.font = "900 30px Sans"
      ctx.fillText("💾  ALMACENAMIENTO", 90, y + 42)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "28px Sans"
      ctx.fillText("Usado: " + discoUsado + " GB  /  Total: " + discoTotal + " GB", 90, y + 78)
      ctx.fillStyle = "#FFD700"
      ctx.font = "bold 30px Sans"
      ctx.fillText(discoPorcentaje + "%", 90, y + 118)
      ctx.fillStyle = "rgba(255,255,255,0.8)"
      ctx.font = "24px Sans"
      ctx.fillText("Libre: " + discoLibre + " GB  •  " + plataforma, 230, y + 118)
      barra(90, y + 135, 900, discoPorcentaje, "#FFD700")

      // ===== SISTEMA =====
      y = 920
      caja(y, 120, "rgba(255,255,255,0.3)")
      ctx.fillStyle = "#AAAAAA"
      ctx.font = "900 26px Sans"
      ctx.fillText("⚙️  SISTEMA", 90, y + 42)
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "26px Sans"
      ctx.fillText(plataforma + "  •  Node " + nodeVersion + "  •  Bot: " + procesoMemoria, 90, y + 82)

      // ===== FOOTER =====
      ctx.textAlign = "center"
      ctx.fillStyle = "rgba(0,0,0,0.75)"
      ctx.beginPath()
      ctx.roundRect(50, 1080, 980, 110, 22)
      ctx.fill()
      ctx.strokeStyle = "#FFD700"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(50, 1080, 980, 110, 22)
      ctx.stroke()

      ctx.fillStyle = "#FFD700"
      ctx.font = "900 32px Sans"
      ctx.fillText("👑  CREADOR: adánzx7  👑", W / 2, 1125)
      ctx.fillStyle = "rgba(255,255,255,0.75)"
      ctx.font = "24px Sans"
      ctx.fillText("Fusión Perfecta  •  Dale con todo, guerrero 💥", W / 2, 1162)

      ctx.fillStyle = "#FFFFFF"
      ctx.font = "bold 28px Sans"
      ctx.fillText("⚡  GOGETA BOT  •  SSJ BLUE  ⚡", W / 2, 1260)
      ctx.fillStyle = "rgba(255,255,255,0.6)"
      ctx.font = "22px Sans"
      ctx.fillText("Escribe .menu para ver todos los comandos", W / 2, 1295)
      ctx.fillStyle = "#FFD700"
      ctx.font = "900 26px Sans"
      ctx.fillText("💥  FUSIÓN PERFECTA  💥", W / 2, 1355)

      const buffer = await canvas.encode("jpeg")
      await sock.sendMessage(jid, { image: Buffer.from(buffer), caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error canvas ping:", e.message)
      await sock.sendMessage(jid, { text: textoCaption + "\n\n⚠️ Error dibujando: " + e.message }, { quoted: m })
    }
  }
}