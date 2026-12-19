import { exec } from "child_process"
import { promisify } from "util"

const execAsync = promisify(exec)
const OWNER = ["639559603767"] // <-- TU NUMERO SIN +

export default {
  name: "update",
  category: "owner",
  alias: ["actualizar", "pull", "gitpull"],

  async execute(sock, m, { args }) {
    const jid = m.key.remoteJid
    const quien = m.key.participant || m.key.remoteJid.split("@")[0]
    const numeroLimpio = quien.replace(/[^0-9]/g, "")

    if (!OWNER.includes(numeroLimpio)) {
      return sock.sendMessage(jid, { text: "❌ Este comando es solo para el owner 👑" }, { quoted: m })
    }

    await sock.sendMessage(jid, { text: "🔄 *Actualizando bot...*\n\nHaciendo `git pull`..." }, { quoted: m })

    try {
      // 1. Git pull
      const { stdout: pullOut, stderr: pullErr } = await execAsync("git pull", { timeout: 60000 })
      let textoPull = (pullOut || "") + (pullErr || "")
      if (!textoPull) textoPull = "Sin cambios"

      // 2. Si hubo cambios, instalar dependencias
      const huboCambios = !textoPull.includes("Already up to date") && !textoPull.includes("Ya está actualizado")
      let textoInstall = ""
      if (huboCambios) {
        await sock.sendMessage(jid, { text: "📦 Hubo cambios, instalando dependencias..." }, { quoted: m })
        const { stdout: instOut } = await execAsync("npm install --no-fund --no-audit", { timeout: 120000 })
        textoInstall = "\n\n📦 *NPM:*\n" + instOut.slice(-800)
      }

      const textoFinal =
        "✅ *ACTUALIZACIÓN COMPLETA*\n\n" +
        "🔄 *GIT PULL:*\n" + textoPull.slice(-1000) +
        textoInstall +
        "\n\n♻️ Reiniciando en 3 segundos..."

      await sock.sendMessage(jid, { text: textoFinal }, { quoted: m })

      setTimeout(() => {
        process.exit(0)
      }, 3000)

    } catch (e) {
      console.log(e)
      await sock.sendMessage(jid, { text: "❌ *Error en update:*\n" + String(e.message).slice(0, 1000) + "\n\n¿Tienes el repo conectado con git? Revisa que la carpeta tenga .git" }, { quoted: m })
    }
  }
}