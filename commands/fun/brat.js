import { createCanvas } from "@napi-rs/canvas"
import { Sticker, StickerTypes } from "wa-sticker-formatter"

export default {
  name: "brat",
  alias: ["brattext"],
  category: "fun",
  desc: "Crea sticker estilo BRAT",
  async execute(sock, m, { args }) {
    try {
      const jid = m.key.remoteJid

      let input = args.join(" ")
      if (!input) {
        const quoted = m.message?.extendedTextMessage?.contextInfo?.quotedMessage
        input = quoted?.conversation || quoted?.extendedTextMessage?.text || ""
      }

      if (!input) {
        await sock.sendMessage(jid, {
          text: "⚠️ *Escribe algo para el brat sticker:*\n\nEj: *.brat gogeta bot*\nEj: *.brat soy la mas perra*"
        }, { quoted: m })
        return
      }

      if (input.length > 60) input = input.slice(0, 60)

      await sock.sendMessage(jid, { react: { text: "💚", key: m.key } })

      const W = 1000, H = 1000
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      // Fondo verde BRAT
      ctx.fillStyle = "#8ACE00"
      ctx.fillRect(0, 0, W, H)

      ctx.fillStyle = "#000000"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"

      let fontSize = 180
      if (input.length > 12) fontSize = 140
      if (input.length > 20) fontSize = 110
      if (input.length > 30) fontSize = 85
      if (input.length > 40) fontSize = 70

      ctx.font = `900 ${fontSize}px Arial, "Arial Narrow", sans-serif`

      const palabras = input.split(" ")
      let lineas = []
      let lineaActual = ""
      for (const palabra of palabras) {
        const prueba = lineaActual ? lineaActual + " " + palabra : palabra
        const ancho = ctx.measureText(prueba).width
        if (ancho > W - 80 && lineaActual) {
          lineas.push(lineaActual)
          lineaActual = palabra
        } else {
          lineaActual = prueba
        }
      }
      if (lineaActual) lineas.push(lineaActual)

      const altoLinea = fontSize * 1.05
      const inicioY = H / 2 - ((lineas.length - 1) * altoLinea) / 2

      ctx.shadowColor = "rgba(0,0,0,0.6)"
      ctx.shadowBlur = 2

      lineas.forEach((linea, i) => {
        ctx.fillText(linea.toLowerCase(), W / 2, inicioY + i * altoLinea)
      })

      const pngBuffer = Buffer.from(await canvas.encode("png"))

      // Convertir a sticker
      const sticker = new Sticker(pngBuffer, {
        pack: "BRAT - GOGETA BOT",
        author: "adánzx7 👑",
        type: StickerTypes.FULL,
        categories: ["💚"],
        id: "brat",
        quality: 80,
        background: "#8ACE00"
      })

      const stickerBuffer = await sticker.toBuffer()

      await sock.sendMessage(jid, { sticker: stickerBuffer }, { quoted: m })
      await sock.sendMessage(jid, { react: { text: "✅", key: m.key } })

    } catch (e) {
      console.log("Error brat sticker:", e)
      await sock.sendMessage(m.key.remoteJid, { text: "❌ Error creando el brat sticker.\n\nError: " + e.message }, { quoted: m })
    }
  }
}