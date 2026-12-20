export default {
  name: "welcome",
  alias: ["bienvenida", "setwelcome"],
  category: "grupo",
  desc: "Activa/desactiva bienvenida con imagen",

  async execute(sock, m, { args }) {
    const jid = m.key.remoteJid
    // Aquí usa tu sistema de config, ejemplo simple con archivo json
    // Si ya tienes un welcome.js, reemplázalo por este
    const fs = await import("fs")
    const path = "./data/welcome.json"
    if (!fs.existsSync("./data")) fs.mkdirSync("./data", { recursive: true })
    let data = {}
    if (fs.existsSync(path)) data = JSON.parse(fs.readFileSync(path))

    const accion = (args[0] || "").toLowerCase()
    if (accion === "on") {
      data[jid] = true
      fs.writeFileSync(path, JSON.stringify(data))
      return await sock.sendMessage(jid, { text: "✅ *WELCOME ACTIVADO*\n\nCuando entre alguien le mando su imagen con su foto + nombre estilo Gogeta Blue." }, { quoted: m })
    }
    if (accion === "off") {
      data[jid] = false
      fs.writeFileSync(path, JSON.stringify(data))
      return await sock.sendMessage(jid, { text: "❌ *WELCOME DESACTIVADO*" }, { quoted: m })
    }
    return await sock.sendMessage(jid, { text: "👋 *WELCOME*\n\n`.welcome on` - Activar\n`.welcome off` - Desactivar\n\nCuando entre alguien, le genera su imagen con su foto y su nombre." }, { quoted: m })
  }
}