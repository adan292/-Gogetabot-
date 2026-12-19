import os from "os"
import fs from "fs"
import path from "path"
import Jimp from "jimp"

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

    const textoCaption =
      "🏓 Ping: " + ping + " ms\n" +
      "🖥️ CPU: " + cpuPromedio + "% | " + cpuNucleos + " nucleos\n" +
      "🧠 RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)\n" +
      "💾 Disco: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)\n" +
      "⏱️ Uptime: " + uptime + " | 🕒 " + hora + " 🇻🇪"

    // ===== DIBUJAR CON JIMP (sin canvas) =====
    try {
      const rutaPing = path.resolve("./media/ping.jpg")
      if (!fs.existsSync(rutaPing)) throw new Error("No existe media/ping.jpg")

      const img = await Jimp.read(rutaPing)
      img.resize(1080, 1080)

      // Oscurecer la parte de abajo con un rectángulo negro semi-transparente
      const overlay = new Jimp(1080, 700, 0x000000B0)
      img.composite(overlay, 0, 380)

      const fontTitulo = await Jimp.loadFont(Jimp.FONT_SANS_64_WHITE)
      const fontTexto = await Jimp.loadFont(Jimp.FONT_SANS_32_WHITE)
      const fontChico = await Jimp.loadFont(Jimp.FONT_SANS_16_WHITE)

      // Título
      img.print(fontTitulo, 0, 20, { text: "GOGETA BOT", alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER }, 1080)

      // Líneas
      const lineas = [
        "PING: " + ping + " ms  |  " + hora + " VE",
        "UPTIME: " + uptime,
        "",
        "CPU: " + cpuModelo,
        "Nucleos: " + cpuNucleos + "  |  Uso: " + cpuPromedio + "%",
        "",
        "RAM: " + ramUsada + " / " + ramTotal + " GB (" + ramPorcentaje + "%)",
        "Libre: " + ramLibre + " GB",
        "",
        "DISCO: " + discoUsado + " / " + discoTotal + " GB (" + discoPorcentaje + "%)",
        "Libre: " + discoLibre + " GB",
        "",
        plataforma + " | Node " + nodeVersion,
        "Memoria Bot: " + procesoMemoria,
        "",
        "BY adánzx7"
      ]

      let y = 410
      for (const linea of lineas) {
        if (linea === "") { y += 15; continue }
        img.print(fontTexto, 50, y, linea, 1000)
        y += 42
      }

      const buffer = await img.getBufferAsync(Jimp.MIME_JPEG)
      await sock.sendMessage(jid, { image: buffer, caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error jimp ping:", e.message)
      await sock.sendMessage(jid, { text: textoCaption }, { quoted: m })
    }
  }
}