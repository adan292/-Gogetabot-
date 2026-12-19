import os from "os"
import fs from "fs"
import path from "path"
import { createCanvas, loadImage } from "canvas"

export default {
  name: "ping",
  category: "general",
  alias: ["speed", "estado", "info", "system"],

  async execute(sock, m) {
    const jid = m.key.remoteJid
    const inicio = Date.now()

    // ===== DATOS REALES =====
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

    // ===== TEXTO QUE VA DENTRO DE LA IMAGEN =====
    const lineas = [
      "⚡ GOGETA BOT - SSJ BLUE",
      "",
      "🏓 PING: " + ping + " ms  |  ⏰ " + hora + " 🇻🇪",
      "⏱️ UPTIME: " + uptime,
      "",
      "🖥️ CPU: " + cpuModelo,
      "Nucleos: " + cpuNucleos + "  |  Uso: " + cpuPromedio + "%",
      "",
      "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB  (" + ramPorcentaje + "%)",
      "Libre: " + ramLibre + " GB",
      "",
      "💾 DISCO: " + discoUsado + " / " + discoTotal + " GB  (" + discoPorcentaje + "%)",
      "Libre: " + discoLibre + " GB",
      "",
      "⚙️ " + plataforma + "  |  Node " + nodeVersion,
      "Memoria Bot: " + procesoMemoria,
      "",
      "👑 BY SAKURAJIMA"
    ]

    // ===== DIBUJAR SOBRE LA IMAGEN =====
    try {
      const rutaPing = path.resolve("./media/ping.jpg")
      if (!fs.existsSync(rutaPing)) throw new Error("No existe media/ping.jpg")

      const img = await loadImage(rutaPing)
      const W = 1080, H = 1080
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      // Fondo: foto completa
      ctx.drawImage(img, 0, 0, W, H)

      // Oscurecer abajo para que se lea el texto
      const grad = ctx.createLinearGradient(0, H * 0.35, 0, H)
      grad.addColorStop(0, "rgba(0,0,0,0)")
      grad.addColorStop(1, "rgba(0,0,0,0.92)")
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Borde azul
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 8
      ctx.strokeRect(10, 10, W - 20, H - 20)

      // Título
      ctx.fillStyle = "#00BFFF"
      ctx.font = "bold 42px Sans"
      ctx.textAlign = "center"
      ctx.fillText("⚡ GOGETA BOT ⚡", W / 2, 70)

      // Líneas de datos
      ctx.textAlign = "left"
      let y = 480
      for (const linea of lineas) {
        if (linea === "") { y += 18; continue }
        if (linea.includes("GOGETA BOT")) continue
        if (linea.includes("BY SAKURAJIMA")) {
          ctx.fillStyle = "#FFD700"
          ctx.font = "bold 30px Sans"
          ctx.textAlign = "center"
          ctx.fillText(linea, W / 2, y + 20)
          continue
        }
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "bold 30px Sans"
        ctx.textAlign = "left"
        // Color por tipo
        if (linea.startsWith("🏓")) ctx.fillStyle = "#00FF7F"
        if (linea.startsWith("🖥️")) ctx.fillStyle = "#00BFFF"
        if (linea.startsWith("🧠")) ctx.fillStyle = "#FF69B4"
        if (linea.startsWith("💾")) ctx.fillStyle = "#FFD700"
        if (linea.startsWith("⚙️")) ctx.fillStyle = "#AAAAAA"
        ctx.fillText(linea, 60, y)
        y += 42
      }

      const buffer = canvas.toBuffer("image/jpeg")

      // Manda la imagen YA con el texto dentro + también en caption por si no se lee
      const textoCaption =
        "🏓 Ping: " + ping + " ms\n" +
        "🖥️ CPU: " + cpuPromedio + "% | " + cpuNucleos + " núcleos\n" +
        "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)\n" +
        "💾 Disco: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)\n" +
        "⏱️ Uptime: " + uptime + " | 🕒 " + hora + " 🇻🇪"

      await sock.sendMessage(jid, { image: buffer, caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error generando imagen ping:", e.message)
      // Si falla canvas, manda solo texto
      const texto =
        "🏓 Ping: " + ping + " ms\n" +
        "🖥️ CPU: " + cpuModelo + " | " + cpuNucleos + " núcleos | " + cpuPromedio + "%\n" +
        "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)\n" +
        "💾 Disco: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)\n" +
        "⚙️ " + plataforma + " | Node " + nodeVersion + "\n" +
        "⏱️ Uptime: " + uptime + " | 🕒 " + hora + " 🇻🇪"
      await sock.sendMessage(jid, { text: texto }, { quoted: m })
    }
  }
}