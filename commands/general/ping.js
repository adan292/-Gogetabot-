import os from "os"
import fs from "fs"
import path from "path"
import { Jimp, loadFont } from "jimp"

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

    // ===== BUSCAR IMAGEN: 1. local, 2. URL de Google =====
    let bufferOriginal = null
    let errorImg = ""

    const rutaPing = path.resolve("./media/ping.jpg")
    const rutaBanner = path.resolve("./media/banner.jpg")

    try {
      if (fs.existsSync(rutaPing)) {
        bufferOriginal = fs.readFileSync(rutaPing)
        console.log("Ping: usando media/ping.jpg")
      } else if (fs.existsSync(rutaBanner)) {
        bufferOriginal = fs.readFileSync(rutaBanner)
        console.log("Ping: usando media/banner.jpg")
      } else {
        console.log("Ping: no existe media/ping.jpg, usando URL")
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", {
          headers: { "User-Agent": "Mozilla/5.0" }
        })
        if (!res.ok) throw new Error("Fetch imagen status " + res.status)
        bufferOriginal = Buffer.from(await res.arrayBuffer())
      }
    } catch (e) {
      errorImg = e.message
      console.log("Error consiguiendo imagen ping:", e.message)
    }

    if (!bufferOriginal) {
      await sock.sendMessage(jid, { text: textoCaption + "\n\n⚠️ No se pudo cargar la imagen: " + errorImg + "\nSube la foto como media/ping.jpg" }, { quoted: m })
      return
    }

    // ===== DIBUJAR CON JIMP =====
    try {
      const img = await Jimp.read(bufferOriginal)
      img.resize({ w: 1080, h: 1080 })

      const overlay = new Jimp({ width: 1080, height: 700, color: 0x000000B0 })
      img.composite({ image: overlay, x: 0, y: 380 })

      const fontTitulo = await loadFont(Jimp.FONT_SANS_64_WHITE)
      const fontTexto = await loadFont(Jimp.FONT_SANS_32_WHITE)

      img.print({ font: fontTitulo, x: 0, y: 20, text: "GOGETA BOT", maxWidth: 1080, alignmentX: Jimp.HORIZONTAL_ALIGN_CENTER })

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
        "BY SAKURAJIMA"
      ]

      let y = 410
      for (const linea of lineas) {
        if (linea === "") { y += 15; continue }
        img.print({ font: fontTexto, x: 50, y: y, text: linea, maxWidth: 1000 })
        y += 42
      }

      const buffer = await img.getBuffer("image/jpeg")
      await sock.sendMessage(jid, { image: buffer, caption: textoCaption }, { quoted: m })

    } catch (e) {
      console.log("Error jimp ping:", e.message)
      await sock.sendMessage(jid, { text: textoCaption + "\n\n⚠️ Error dibujando imagen: " + e.message }, { quoted: m })
    }
  }
}