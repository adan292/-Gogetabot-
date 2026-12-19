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

    const textoCaption =
      "🏓 Ping: " + ping + " ms\n" +
      "🖥️ CPU: " + cpuPromedio + "% | " + cpuNucleos + " nucleos\n" +
      "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)\n" +
      "💾 Disco: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)\n" +
      "⏱️ Uptime: " + uptime + " | 🕒 " + hora + " 🇻🇪"

    // Buscar imagen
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

      ctx.drawImage(img, 0, 0, W, H)

      // Degradado negro abajo
      const grad = ctx.createLinearGradient(0, H * 0.35, 0, H)
      grad.addColorStop(0, "rgba(0,0,0,0)")
      grad.addColorStop(1, "rgba(0,0,0,0.92)")
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, W, H)

      // Borde
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 8
      ctx.strokeRect(10, 10, W - 20, H - 20)

      // Título
      ctx.fillStyle = "#00BFFF"
      ctx.font = "bold 48px Sans"
      ctx.textAlign = "center"
      ctx.fillText("⚡ GOGETA BOT ⚡", W / 2, 70)

      // Datos
      ctx.textAlign = "left"
      ctx.font = "bold 30px Sans"
      const lineas = [
        ["🏓 PING: " + ping + " ms  |  " + hora + " VE", "#00FF7F"],
        ["⏱️ UPTIME: " + uptime, "#FFFFFF"],
        ["", "#FFFFFF"],
        ["🖥️ CPU: " + cpuModelo, "#00BFFF"],
        ["Nucleos: " + cpuNucleos + "  |  Uso: " + cpuPromedio + "%", "#FFFFFF"],
        ["", "#FFFFFF"],
        ["🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)", "#FF69B4"],
        ["Libre: " + ramLibre + " GB", "#FFFFFF"],
        ["", "#FFFFFF"],
        ["💾 DISCO: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)", "#FFD700"],
        ["Libre: " + discoLibre + " GB", "#FFFFFF"],
        ["", "#FFFFFF"],
        ["⚙️ " + plataforma + " | Node " + nodeVersion, "#AAAAAA"],
        ["Memoria Bot: " + procesoMemoria, "#AAAAAA"],
      ]

      let y = 480
      for (const [linea, color] of lineas) {
        if (linea === "") { y += 18; continue }
        ctx.fillStyle = color
        ctx.fillText(linea, 60, y)
        y += 42
      }

      ctx.fillStyle = "#FFD700"
      ctx.font = "bold 32px Sans"
      ctx.textAlign = "center"
      ctx.fillText("👑 BY adánzx7", W / 2, y + 20)

      const buffer = await canvas.encode("jpeg")
      await sock.sendMessage(jid, { image: Buffer.from(buffer), caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error canvas ping:", e.message)
      await sock.sendMessage(jid, { text: textoCaption + "\n\n⚠️ Error dibujando: " + e.message }, { quoted: m })
    }
  }
}