import fs from "fs"
import path from "path"
import { createCanvas, loadImage } from "@napi-rs/canvas"

export async function handleWelcome(sock, update) {
  try {
    const { id, participants, action } = update
    if (action !== "add") return

    const metadata = await sock.groupMetadata(id)
    const groupName = metadata.subject || "Grupo"
    const total = metadata.participants.length

    for (const userJid of participants) {
      const nombre = userJid.split("@")[0]
      let pushName = nombre
      try {
        const contact = await sock.getContactById?.(userJid).catch(() => null)
        if (contact?.notify) pushName = contact.notify
      } catch {}
      const nombreCorto = pushName.length > 18 ? pushName.slice(0, 18) + "..." : pushName

      let pfpBuffer = null
      try {
        const url = await sock.profilePictureUrl(userJid, "image")
        const res = await fetch(url)
        pfpBuffer = Buffer.from(await res.arrayBuffer())
      } catch {
        pfpBuffer = null
      }

      let fondoBuffer = null
      const rutaBanner = path.resolve("./media/banner.jpg")
      const rutaWelcome = path.resolve("./media/welcome.jpg")
      if (fs.existsSync(rutaWelcome)) fondoBuffer = fs.readFileSync(rutaWelcome)
      else if (fs.existsSync(rutaBanner)) fondoBuffer = fs.readFileSync(rutaBanner)
      else {
        const res = await fetch("https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuInHkSC3c2OocYeTnhF2Sx-VGVCBiaQrizSjXcHl5lQ&s=10", { headers: { "User-Agent": "Mozilla/5.0" } })
        fondoBuffer = Buffer.from(await res.arrayBuffer())
      }

      const imgFondo = await loadImage(fondoBuffer)
      const W = 1080, H = 1350
      const canvas = createCanvas(W, H)
      const ctx = canvas.getContext("2d")

      ctx.drawImage(imgFondo, 0, 0, W, H)
      ctx.fillStyle = "rgba(0,0,0,0.45)"
      ctx.fillRect(0, 0, W, H)

      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 6
      ctx.strokeRect(8, 8, W - 16, H - 16)
      ctx.strokeStyle = "rgba(255,215,0,0.8)"
      ctx.lineWidth = 2
      ctx.strokeRect(20, 20, W - 40, H - 40)

      const cx = W / 2, cy = 310, radio = 170
      ctx.beginPath()
      ctx.arc(cx, cy, radio + 12, 0, Math.PI * 2)
      ctx.fillStyle = "#00BFFF"
      ctx.fill()
      ctx.beginPath()
      ctx.arc(cx, cy, radio + 6, 0, Math.PI * 2)
      ctx.fillStyle = "#FFD700"
      ctx.fill()

      ctx.save()
      ctx.beginPath()
      ctx.arc(cx, cy, radio, 0, Math.PI * 2)
      ctx.clip()
      if (pfpBuffer) {
        const pfp = await loadImage(pfpBuffer)
        ctx.drawImage(pfp, cx - radio, cy - radio, radio * 2, radio * 2)
      } else {
        ctx.fillStyle = "#111133"
        ctx.fillRect(cx - radio, cy - radio, radio * 2, radio * 2)
        ctx.fillStyle = "#FFFFFF"
        ctx.font = "900 140px Sans"
        ctx.textAlign = "center"
        ctx.fillText(nombreCorto[0].toUpperCase(), cx, cy + 50)
      }
      ctx.restore()

      ctx.textAlign = "center"
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "900 36px Sans"
      ctx.fillText("—  BIENVENIDO A  —", W / 2, 570)

      ctx.fillStyle = "#FFD700"
      ctx.shadowColor = "#FFD700"
      ctx.shadowBlur = 20
      ctx.font = "900 72px Sans"
      ctx.fillText("GOGETA", W / 2, 650)
      ctx.fillText("GROUP", W / 2, 730)
      ctx.shadowBlur = 0

      ctx.fillStyle = "#FFFFFF"
      ctx.font = "900 78px Sans"
      ctx.fillText(nombreCorto, W / 2, 840)

      ctx.fillStyle = "rgba(0,0,0,0.75)"
      ctx.beginPath()
      ctx.roundRect(W / 2 - 230, 875, 460, 62, 30)
      ctx.fill()
      ctx.strokeStyle = "#00BFFF"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.roundRect(W / 2 - 230, 875, 460, 62, 30)
      ctx.stroke()
      ctx.fillStyle = "#FFFFFF"
      ctx.font = "bold 34px Sans"
      ctx.fillText("👤  Miembro #" + total, W / 2, 917)

      ctx.fillStyle = "#00BFFF"
      ctx.font = "bold 30px Sans"
      ctx.fillText("👥  " + groupName.slice(0, 30), W / 2, 990)

      ctx.fillStyle = "#FFFFFF"
      ctx.font = "28px Sans"
      ctx.fillText("😊          🛡️          ⚔️", W / 2, 1060)
      ctx.fillStyle = "rgba(255,255,255,0.9)"
      ctx.font = "26px Sans"
      ctx.fillText("Disfruta    respeta       Dale con", W / 2, 1095)
      ctx.fillText("               las reglas    todo guerrero", W / 2, 1125)

      ctx.fillStyle = "#FFD700"
      ctx.font = "900 30px Sans"
      ctx.fillText("👑  CREADOR: adánzx7  👑", W / 2, 1210)
      ctx.fillStyle = "rgba(255,255,255,0.7)"
      ctx.font = "24px Sans"
      ctx.fillText("Escribe .menu para ver los comandos", W / 2, 1245)

      const buffer = await canvas.encode("jpeg")
      const caption =
        "⚡ *¡BIENVENIDO A GOGETA GROUP!* ⚡\n\n" +
        "👋 Hola @" + nombre + "!\n" +
        "👤 Eres el miembro *" + total + "*\n" +
        "👥 Grupo: *" + groupName + "*\n\n" +
        "✦ Disfruta, respeta las reglas\n" +
        "✦ Escribe *.menu* para ver comandos\n" +
        "✦ Escribe *.gogeta* + tu pregunta\n\n" +
        "👑 *By adánzx7* 👑\n" +
        "💥 Dale con todo, guerrero!"

      await sock.sendMessage(id, { image: Buffer.from(buffer), caption, mentions: [userJid] })
    }
  } catch (e) {
    console.log("Error welcome:", e.message)
  }
}