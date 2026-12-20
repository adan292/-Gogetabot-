import fs from "fs"
import { exec } from "child_process"
import { promisify } from "util"
const run = promisify(exec)

export default {
  name: "bratv",
  alias: ["bratvideo", "bratvid"],
  category: "fun",
  desc: "Video estilo BRAT verde",

  async execute(sock, m, { args }) {
    const jid = m.key.remoteJid
    const texto = args.join(" ").trim()

    if (!texto) {
      return await sock.sendMessage(jid, { text: "💚 *BRATV*\n\nUsa:\n`.bratv hola cracks`\n`.bratv soy brat`\n\nTe hago un video verde limón estilo BRAT con tu texto." }, { quoted: m })
    }

    // Limitar texto para que se vea bien en el video
    const textoLimpio = texto.slice(0, 30).replace(/'/g, "").replace(/"/g, "").replace(/:/g, "").toLowerCase()
    const tmp = "./tmp"
    if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true })
    const id = Date.now()
    const out = tmp + "/bratv_" + id + ".mp4"

    try {
      await sock.sendMessage(jid, { react: { text: "💚", key: m.key } })

      // 👇 Video 512x512, 5 seg, fondo verde BRAT #8ACE00, texto negro Arial, con zoom
      // drawtext necesita fuente, usa DejaVu que ya viene en el hosting
      const cmd = `ffmpeg -y -f lavfi -i color=c=0x8ACE00:s=512x512:d=5 -vf "zoompan=z='min(zoom+0.0015,1.2)':d=125:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=512x512:fps=25,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${textoLimpio}':fontcolor=black:fontsize=58:x=(w-text_w)/2:y=(h-text_h)/2:box=0" -c:v libx264 -pix_fmt yuv420p -t 5 "${out}"`

      await run(cmd)

      if (!fs.existsSync(out)) throw new Error("No se creó el video")

      const buffer = fs.readFileSync(out)
      await sock.sendMessage(jid, { video: buffer, mimetype: "video/mp4", caption: "💚 *" + texto + "*\n\n👑 *GOGETA BOT* | BRAT" }, { quoted: m })

      fs.unlinkSync(out)

    } catch (e) {
      console.log("Error bratv:", e.message)
      await sock.sendMessage(jid, { text: "❌ No pude hacer el bratv.\nError: " + e.message + "\n\nPrueba: `.bratv hola`" }, { quoted: m })
    }
  }
}