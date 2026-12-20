import { createCanvas, loadImage } from "@napi-rs/canvas"
import fs from "fs"

export async function crearWelcome({ nombre, fotoBuffer, grupoNombre, tipo = "bienvenida" }) {
  const W = 800, H = 400
  const canvas = createCanvas(W, H)
  const ctx = canvas.getContext("2d")

  // 1. Fondo Gogeta
  try {
    const bg = await loadImage("./media/welcome-bg.jpg")
    // Cubrir todo sin deformar
    const scale = Math.max(W / bg.width, H / bg.height)
    const nw = bg.width * scale, nh = bg.height * scale
    ctx.drawImage(bg, (W - nw) / 2, (H - nh) / 2, nw, nh)
  } catch {
    ctx.fillStyle = "#000000"
    ctx.fillRect(0, 0, W, H)
  }

  // 2. Sombra oscura a la izquierda para que se lea el nombre
  const grad = ctx.createLinearGradient(0, 0, W, 0)
  grad.addColorStop(0, "rgba(0,0,0,0.85)")
  grad.addColorStop(0.55, "rgba(0,0,0,0.35)")
  grad.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // 3. Foto de perfil en círculo - izquierda
  const cx = 120, cy = 200, r = 95
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.closePath()
  ctx.clip()

  try {
    if (fotoBuffer) {
      const foto = await loadImage(fotoBuffer)
      // Recortar cuadrado centrado
      const size = Math.min(foto.width, foto.height)
      ctx.drawImage(foto, (foto.width - size) / 2, (foto.height - size) / 2, size, size, cx - r, cy - r, r * 2, r * 2)
    } else throw new Error("sin foto")
  } catch {
    ctx.fillStyle = "#1a1a1a"
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2)
    ctx.fillStyle = "#fff"
    ctx.font = "bold 100px Sans"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText(nombre.charAt(0).toUpperCase(), cx, cy + 5)
  }
  ctx.restore()

  // Borde azul Gogeta alrededor de la foto
  ctx.beginPath()
  ctx.arc(cx, cy, r + 4, 0, Math.PI * 2)
  ctx.strokeStyle = "#00A3FF"
  ctx.lineWidth = 8
  ctx.stroke()

  // Borde naranja
  ctx.beginPath()
  ctx.arc(cx, cy, r + 12, 0, Math.PI * 2)
  ctx.strokeStyle = "#FF8C00"
  ctx.lineWidth = 3
  ctx.stroke()

  // 4. Textos - derecha de la foto
  ctx.textAlign = "left"
  ctx.textBaseline = "alphabetic"

  // BIENVENIDO / ADIOS
  ctx.fillStyle = "#00A3FF"
  ctx.font = "900 52px Sans"
  ctx.fillText(tipo === "bienvenida" ? "BIENVENIDO" : "ADIOS", 250, 140)

  // Nombre del usuario - se achica si es muy largo
  let fontSize = 46
  ctx.font = `900 ${fontSize}px Sans`
  while (ctx.measureText(nombre).width > 480 && fontSize > 22) {
    fontSize -= 4
    ctx.font = `900 ${fontSize}px Sans`
  }
  ctx.fillStyle = "#FFFFFF"
  ctx.fillText(nombre, 250, 200)

  // Grupo
  ctx.fillStyle = "#FF8C00"
  ctx.font = "700 26px Sans"
  ctx.fillText("a " + grupoNombre.slice(0, 28), 250, 245)

  // Abajo
  ctx.fillStyle = "#FFFFFF"
  ctx.font = "600 20px Sans"
  ctx.fillText("👑 GOGETA BOT • SSJ BLUE", 250, 310)

  return canvas.encode("jpeg")
}