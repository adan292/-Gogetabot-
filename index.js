import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PREFIX = "."
const OWNER = ["639559603767@s.whatsapp.net"]
const BOT_NOMBRE = "GOGETA BOT"

// 👇 Import seguro del welcome - si falla, el bot sigue funcionando
let crearWelcome = null
try {
  const mod = await import("./utils/welcomeCard.js")
  crearWelcome = mod.crearWelcome
  console.log("✅ WelcomeCard cargado")
} catch (e) {
  console.log("⚠️ WelcomeCard NO cargado, el bot seguirá sin welcome:", e.message)
}

const comandos = new Map()
const aliasMap = new Map()

async function cargarComandos() {
  const base = path.join(__dirname, "commands")
  if (!fs.existsSync(base)) fs.mkdirSync(base, { recursive: true })
  const categorias = fs.readdirSync(base)
  for (const cat of categorias) {
    const carpeta = path.join(base, cat)
    if (!fs.statSync(carpeta).isDirectory()) continue
    const archivos = fs.readdirSync(carpeta).filter(f => f.endsWith(".js"))
    for (const archivo of archivos) {
      try {
        const mod = await import(`./commands/${cat}/${archivo}`)
        const cmd = mod.default
        if (!cmd?.name || !cmd?.execute) continue
        comandos.set(cmd.name, { ...cmd, category: cat })
        if (cmd.alias) for (const a of cmd.alias) aliasMap.set(a, cmd.name)
        console.log(`✅ Comando cargado: ${cmd.name} [${cat}]`)
      } catch (e) {
        console.log(`❌ Error cargando ${archivo}:`, e.message)
      }
    }
  }
  console.log(`📦 Total comandos: ${comandos.size}`)
}

async function iniciar() {
  await cargarComandos()
  const { state, saveCreds } = await useMultiFileAuthState("./session")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    browser: ["GOGETA BOT", "Chrome", "1.0"],
    markOnlineOnConnect: true,
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close") {
      const debeReconectar = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut
      console.log("❌ Conexión cerrada, reconectando:", debeReconectar)
      if (debeReconectar) iniciar()
    }
    if (connection === "open") {
      console.log(`╔════════════════════════════╗`)
      console.log(`║  ⚡ GOGETA BOT CONECTADO ⚡  ║`)
      console.log(`║  🤖 Bot: ${sock.user?.id?.split(":")[0]}       ║`)
      console.log(`║  👑 Dueño: +63 955 960 3767  ║`)
      console.log(`║  👑 Creador: adánzx7       ║`)
      console.log(`║  🔵 SSJ BLUE MODE          ║`)
      console.log(`╚════════════════════════════╝`)
      console.log(`✅ Bot listo. Escribe .menu`)
    }
  })

  // 👋 WELCOME
  sock.ev.on("group-participants.update", async ({ id, participants, action }) => {
    try {
      if (!crearWelcome) return
      let data = {}
      if (fs.existsSync("./data/welcome.json")) data = JSON.parse(fs.readFileSync("./data/welcome.json"))
      if (!data[id]) return
      const metadata = await sock.groupMetadata(id)
      const grupoNombre = metadata.subject || "el grupo"
      for (const user of participants) {
        if (action === "add" || action === "remove") {
          const esBienvenida = action === "add"
          const miembro = metadata.participants.find(p => p.id === user)
          let nombre = miembro?.name || user.split("@")[0]
          let fotoBuffer = null
          try {
            const url = await sock.profilePictureUrl(user, "image")
            const res = await fetch(url)
            fotoBuffer = Buffer.from(await res.arrayBuffer())
          } catch {}
          const img = await crearWelcome({ nombre, fotoBuffer, grupoNombre, tipo: esBienvenida ? "bienvenida" : "adios" })
          if (esBienvenida) {
            await sock.sendMessage(id, { image: img, caption: `👋 *BIENVENIDO @${user.split("@")[0]}*\n\n💫 Bienvenido a *${grupoNombre}*\n📜 Lee las reglas\n👑 *GOGETA BOT*`, mentions: [user] })
          } else {
            await sock.sendMessage(id, { image: img, caption: `👋 Se fue @${user.split("@")[0]} de *${grupoNombre}*\n👑 *GOGETA BOT*`, mentions: [user] })
          }
        }
      }
    } catch (e) { console.log("Error welcome:", e.message) }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    try {
      const m = messages[0]
      if (!m?.message) return
      if (m.key.fromMe) return
      const jid = m.key.remoteJid
      const esGrupo = jid.endsWith("@g.us")
      const texto = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || m.message.videoMessage?.caption || ""
      if (!texto.startsWith(PREFIX)) return
      const args = texto.slice(PREFIX.length).trim().split(/\s+/)
      const nombreCmd = args.shift().toLowerCase()
      const comandoNombre = comandos.has(nombreCmd) ? nombreCmd : aliasMap.get(nombreCmd)
      if (!comandoNombre) return
      const cmd = comandos.get(comandoNombre)
      const senderJid = m.key.participant || m.key.remoteJid
      const esOwner = OWNER.includes(senderJid) || m.key.fromMe
      console.log(`📩 Comando: ${comandoNombre} | De: ${m.key.id} | Alt: ${senderJid} | Grupo: ${esGrupo} | Owner: ${esOwner}`)
      await cmd.execute(sock, m, { comandoNombre, args, texto, prefix: PREFIX, esGrupo, esOwner, senderJid, jid })
    } catch (e) {
      console.log("Error en mensaje:", e.message)
    }
  })
}

iniciar()