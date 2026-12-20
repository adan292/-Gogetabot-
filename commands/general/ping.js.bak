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
    const cpuPromedio = (cpuUso.reduce((a, b) => a + b, 0) / cpuUso.length).toFixed(1)

    const ramTotal = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2)
    const ramLibre = (os.freemem() / 1024 / 1024 / 1024).toFixed(2)
    const ramUsada = (ramTotal - ramLibre).toFixed(2)
    const ramPorcentaje = ((ramUsada / ramTotal) * 100).toFixed(1)

    let discoTotal = "N/A", discoLibre = "N/A", discoUsado = "N/A", discoPorcentaje = "0"
    try {
      const stats = fs.statfsSync("./")
      const total = stats.blocks * stats.bsize
      const libre = stats.bfree * stats.bsize
      const usado = total - libre
      discoTotal = (total / 1024 / 1024 / 1024).toFixed(2)
      discoLibre = (libre / 1024 / 1024 / 1024).toFixed(2)
      discoUsado = (usado / 1024 / 1024 / 1024).toFixed(2)
      discoPorcentaje = ((usado / total) * 100).toFixed(1)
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
      const W = 1080, H = 1080
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      // Foto de fondo
      ctx.drawImage(img, 0, 0, W, H)

      // Oscurecer todo un poco
      ctx.fillStyle = "rgba(0,0,0,0.35)"
      ctx.fillRect(0, 0, W, H)

      // ===== PANEL CENTRAL =====
      const panelX = 50, panelY = 150, panelW = 980, panelH = 780
      ctx.fillStyle = "rgba(0,0,0,0.78)"
      ctx.beginPath()
      ctx.roundRect(panelX, panelY, panelW, panelH, 30)
      ctx.fill()

      // Borde azul brillante
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.roundRect(panelX, panelY, panelW, panelH, 30)
      ctx.stroke()

      // Borde interior dorado fino
      ctx.strokeStyle = "rgba(255,215,0,0.6)"
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.roundRect(panelX + 10, panelY + 10, panelW - 20, panelH - 20, 24)
      ctx.stroke()

      // ===== TÍTULO =====
      ctx.textAlign = "center"
      ctx.fillStyle = "#00BFFF"
      ctx.font = "900 52px Sans"
      ctx.fillText("⚡ GOGETA BOT ⚡", W / 2, 95)

      ctx.fillStyle = "#FFD700"
      ctx.font = "bold 26px Sans"
      ctx.fillText("—  SSJ BLUE MODE  —", W / 2, 132)

      // ===== DATOS =====
      ctx.textAlign = "left"
      let y = 230

      function titulo(texto, color) {
        ctx.fillStyle = color
        ctx.font = "900 30px Sans"
        ctx.fillText(texto, 90, y)
        y += 38
      }
      function dato(texto) {
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "28px Sans"
        ctx.fillText(texto, 90, y)
        y += 38
      }
      function barra(porcentaje, color) {
        const bx = 90, bw = 900, bh = 12
        ctx.fillStyle = "rgba(255,255,255,0.15)"
        ctx.beginPath()
        ctx.roundRect(bx, y, bw, bh, 6)
        ctx.fill()
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect(bx, y, bw * (porcentaje / 100), bh, 6)
        ctx.fill()
        y += 30
      }
      function separador() {
        ctx.strokeStyle = "rgba(255,255,255,0.12)"
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(90, y)
        ctx.lineTo(990, y)
        ctx.stroke()
        y += 28
      }

      // Velocidad
      titulo("🏓  VELOCIDAD", "#00FF7F")
      dato("Ping: " + ping + " ms  •  " + estado)
      dato("Hora: " + hora + "  🇻🇪  •  Uptime: " + uptime)
      separador()

      // CPU
      titulo("🖥️  CPU", "#00BFFF")
      dato(cpuModelo)
      dato("Núcleos: " + cpuNucleos + "  •  Uso: " + cpuPromedio + "%")
      barra(cpuPromedio, "#00BFFF")
      separador()

      // RAM
      titulo("🧠  RAM", "#FF69B4")
      dato("Usada: " + ramUsada + " GB  /  Total: " + ramTotal + " GB")
      dato("Libre: " + ramLibre + " GB  •  " + ramPorcentaje + "%")
      barra(ramPorcentaje, "#FF69B4")
      separador()

      // Disco
      titulo("💾  ALMACENAMIENTO", "#FFD700")
      dato("Usado: " + discoUsado + " GB  /  Total: " + discoTotal + " GB")
      dato("Libre: " + discoLibre + " GB  •  " + discoPorcentaje + "%")
      barra(discoPorcentaje, "#FFD700")
      separador()

      // Sistema
      ctx.fillStyle = "#AAAAAA"
      ctx.font = "24px Sans"
      ctx.fillText("⚙️  " + plataforma + "  •  Node " + nodeVersion + "  •  Bot: " + procesoMemoria, 90, y)
      y += 40

      // ===== FOOTER =====
      ctx.textAlign = "center"
      ctx.fillStyle = "#FFD700"
      ctx.font = "900 30px Sans"
      ctx.fillText("👑  CREADOR: adánzx7  👑", W / 2, 980)
      ctx.fillStyle = "rgba(255,255,255,0.7)"
      ctx.font = "22px Sans"
      ctx.fillText("Fusión Perfecta  •  Dale con todo, guerrero 💥", W / 2, 1012)

      const buffer = await canvas.encode("jpeg")
      await sock.sendMessage(jid, { image: Buffer.from(buffer), caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error canvas ping:", e.message)
      await sock.sendMessage(jid, { text: textoCaption + "\n\n⚠️ Error dibujando: " + e.message }, { quoted: m })
    }
  }
}