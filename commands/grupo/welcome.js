import fs from "fs"
const DB_PATH = "./database/welcome.json"
export default {
  name: "welcome",
  category: "grupo",
  alias: ["bienvenida"],
  async execute(sock, m, { args }) {
    const jid = m.key.remoteJid
    if (!jid.endsWith("@g.us")) return sock.sendMessage(jid, { text: "❌ Este comando solo es en grupos" }, { quoted: m })
    const opt = (args[0] || "").toLowerCase()
    if (opt !== "on" && opt !== "off") return sock.sendMessage(jid, { text: "⚡ Uso: *.welcome on* / *.welcome off*" }, { quoted: m })

    let db = {}
    try { if (fs.existsSync(DB_PATH)) db = JSON.parse(fs.readFileSync(DB_PATH, "utf-8")) } catch {}
    if (!fs.existsSync("./database")) fs.mkdirSync("./database", { recursive: true })
    db[jid] = opt === "on"
    fs.writeFileSync(DB_PATH, JSON.stringify(db))
    await sock.sendMessage(jid, { text: opt === "on" ? "✅ Bienvenida activada" : "❌ Bienvenida desactivada" }, { quoted: m })
  }
}