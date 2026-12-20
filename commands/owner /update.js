import { exec } from "child_process"
import { promisify } from "util"
const execAsync = promisify(exec)

export default {
  name: "update",
  alias: ["actualizar", "reiniciar", "restart"],
  category: "owner",
  desc: "Actualiza y reinicia el bot",

  async execute(sock, m, { isOwner, comandos }) {
    const jid = m.key.remoteJid

    if (!isOwner) {
      await sock.sendMessage(jid, { text: "❌ Solo el dueño puede usar esto 👑\n\nDueño: +63 955 960 3767" }, { quoted: m })
      return
    }

    await sock.sendMessage(jid, { text: "⚡ *Actualizando GOGETA BOT...*\n\n🔄 Descargando cambios...\n⏳ Espera 10 segundos..." }, { quoted: m })

    try {
      // 1. Intenta hacer git pull si tienes repo
      try {
        const { stdout } = await execAsync("git pull", { timeout: 20000 })
        console.log("Git pull:", stdout)
      } catch {
        console.log("No hay git, solo recargo comandos")
      }

      // 2. Recarga comandos sin reiniciar todo
      // El index.js ya tiene cargarComandos(), pero aquí avisamos
      await sock.sendMessage(jid, { text: "✅ *Actualización lista*\n\n📦 Comandos: " + new Set([...comandos.values()].map(c => c.name)).size + "\n🤖 Bot: 639641354739\n👑 Dueño: +63 955 960 3767\n\n🔄 *Reiniciando en 3 segundos...*" }, { quoted: m })

      // 3. Reinicia el proceso para aplicar todo
      setTimeout(() => {
        console.log("🔄 Reinicio por .update del dueño")
        process.exit(0)
      }, 3000)

    } catch (e) {
      console.log("Error update:", e)
      await sock.sendMessage(jid, { text: "❌ Error al actualizar: " + e.message }, { quoted: m })
    }
  }
}