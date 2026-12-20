import fs from "fs"
import { exec } from "child_process"
import { promisify } from "util"
const run = promisify(exec)

export default {
  name: "bratv",
  alias: ["bratvideo", "bratvid", "bratsticker"],
  category: "fun",
  desc: "Sticker BRAT con movimiento",

  async execute(sock, m, { args }) {
    const jid = m.key.remoteJid
    const texto = args.join(" ").trim()

    if (!texto) {
      return await sock.sendMessage(jid, { text: "💚 *BRATV CON MOVIMIENTO*\n\nUsa:\n`.bratv hola cracks`\n`.bratv soy brat`\n\nSticker verde BRAT que se mueve, tiembla y rebota." }, { quoted: m })
    }

    const textoLimpio = texto.slice(0, 25).replace(/'/g, "").replace(/"/g, "").replace(/:/g, "").toLowerCase()
    const tmp = "./tmp"
    if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true })
    const id = Date.now()
    const out = tmp + "/bratv_" + id + ".webp"

    try {
      await sock.sendMessage(jid, { react: { text: "💚", key: m.key } })

      // 👇 MOVIMIENTO:
      // - zoom que entra y sale
      // - texto se mueve de lado a lado: 20*sin(t)
      // - texto tiembla / rebota: 10*sin(t*10) + rebote vertical
      // - rotación leve del fondo
      const vf = `zoompan=z='1+0.08*sin(2*PI*t)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=512x512:fps=25,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${textoLimpio}':fontcolor=black:fontsize=62:x=(w-text_w)/2+25*sin(2*PI*t*1.5):y=(h-text_h)/2+18*sin(2*PI*t*3)+8*sin(2*PI*t*12),split[a][b];[a]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[b][p]paletteuse`

      const cmd = `ffmpeg -y -f lavfi -i color=c=0x8ACE00:s=512x512:d=3 -vf "${vf}" -loop 0 -t 3 "${out}"`
      await run(cmd)

      if (!fs.existsSync(out)) throw new Error("No se creó el sticker")

      const buffer = fs.readFileSync(out)
      await sock.sendMessage(jid, { sticker: buffer }, { quoted: m })
      fs.unlinkSync(out)

    } catch (e) {
      console.log("Error bratv movimiento:", e.message)
      try {
        // Fallback sin fontfile
        const vf2 = `zoompan=z='1+0.08*sin(2*PI*t)':d=75:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=512x512:fps=25,drawtext=text='${textoLimpio}':fontcolor=black:fontsize=62:x=(w-text_w)/2+25*sin(2*PI*t*1.5):y=(h-text_h)/2+18*sin(2*PI*t*3)+8*sin(2*PI*t*12),split[a][b];[a]palettegen=reserve_transparent=on:transparency_color=ffffff[p];[b][p]paletteuse`
        const cmd2 = `ffmpeg -y -f lavfi -i color=c=0x8ACE00:s=512x512:d=3 -vf "${vf2}" -loop 0 -t 3 "${out}"`
        await run(cmd2)
        const buffer2 = fs.readFileSync(out)
        await sock.sendMessage(jid, { sticker: buffer2 }, { quoted: m })
        fs.unlinkSync(out)
      } catch (e2) {
        await sock.sendMessage(jid, { text: "❌ No pude hacer el brat con movimiento.\nError: " + e2.message }, { quoted: m })
      }
    }
  }
}