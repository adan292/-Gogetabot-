import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, jidNormalizedUser } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import qrcode from "qrcode-terminal"
import { handleWelcome } from "./events/welcome.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

if (!fs.existsSync("./media")) fs.mkdirSync("./media", { recursive: true })
if (!fs.existsSync("./database")) fs.mkdirSync("./database", { recursive: true })
if (!fs.existsSync("./sessions")) fs.mkdirSync("./sessions", { recursive: true })
if (!fs.existsSync("./sessions/subbots")) fs.mkdirSync("./sessions/subbots", { recursive: true })

const comandos = new Map()

async function cargarComandos() {
  comandos.clear()
  const base = path.join(__dirname, "commands")
  if (!fs.existsSync(base)) {
    console.log("⚠️ No existe carpeta commands/")
    return
  }
  const carpetas = fs.readdirSync(base)
  for (const carpeta of carpetas) {
    const rutaCarpeta = path.join(base, carpeta)
    if (!fs.statSync(rutaCarpeta).isDirectory()) continue
    const archivos = fs.readdirSync(rutaCarpeta).filter(f => f.endsWith(".js"))
    for (const archivo of archivos) {
      try {
        const rutaCompleta = path.join(rutaCarpeta, archivo)
        const mod = await import(rutaCompleta + "?t=" + Date.now())
        const cmd = mod.default
        if (!cmd || !cmd.name) continue
        comandos.set(cmd.name, cmd)
        if (cmd.alias) {
          for (const al of cmd.alias) comandos.set(al, cmd)
        }
        console.log("✅ Comando cargado: " + cmd.name + " [" + (cmd.category || carpeta) + "]")
      } catch (e) {
        console.log("❌ Error cargando " + archivo + ":", e.message)
      }
    }
  }
  console.log("📦 Total comandos: " + new Set([...comandos.values()].map(c => c.name)).size)
}

async function procesarMensaje(sock, m) {
  try {
    if (!m.message) return
    const texto =
      m.message?.conversation ||
      m.message?.extendedTextMessage?.text ||
      m.message?.imageMessage?.caption ||
      m.message?.videoMessage?.caption ||
      ""

    if (!texto) return
    if (!texto.startsWith(".")) return

    const args = texto.slice(1).trim().split(/ +/)
    const comandoNombre = args.shift().toLowerCase()
    const cmd = comandos.get(comandoNombre)
    if (!cmd) return

    const jid = m.key.remoteJid
    const esGrupo = jid.endsWith("@g.us")
    const sender = m.key.participant || m.key.remoteJid
    const numeroSender = sender.split("@")[0]

    let metadata = null
    let isAdmin = false
    let isBotAdmin = false
    if (esGrupo) {
      try {
        metadata = await sock.groupMetadata(jid)
        const participante = metadata.participants.find(p => p.id === sender)
        isAdmin = participante?.admin === "admin" || participante?.admin === "superadmin"
        const botId = jidNormalizedUser(sock.user.id)
        const botPart = metadata.participants.find(p => p.id === botId)
        isBotAdmin = botPart?.admin === "admin" || botPart?.admin === "superadmin"
      } catch {}
    }

    const isOwner = m.key.fromMe

    console.log("📩 Comando: " + comandoNombre + " | De: " + numeroSender + " | Grupo: " + esGrupo)

    if (cmd.category === "owner" && !isOwner) {
      await sock.sendMessage(jid, { text: "❌ Este comando solo lo puede usar el dueño 👑" }, { quoted: m })
      return
    }

    if (cmd.category === "admin" && esGrupo && !isAdmin && !isOwner) {
      await sock.sendMessage(jid, { text: "❌ Solo admins pueden usar esto 🛡️" }, { quoted: m })
      return
    }

    await cmd.execute(sock, m, {
      args,
      comandos,
      texto,
      comandoNombre,
      isOwner,
      isAdmin,
      isBotAdmin,
      metadata,
      prefix: ".",
      botName: "GOGETA BOT",
      creador: "adánzx7"
    })

  } catch (e) {
    console.log("Error procesando mensaje:", e)
  }
}

async function conectarBot() {
  await cargarComandos()
  const { state, saveCreds } = await useMultiFileAuthState("./sessions/main")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, pino({ level: "silent" }))
    },
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["GOGETA BOT", "Chrome", "1.0.0"],
    markOnlineOnConnect: true,
    syncFullHistory: false
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect, qr } = update

    if (qr) {
      console.log("📱 ESCANEA EL QR:")
      qrcode.generate(qr, { small: true })
    }

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode
      const debeReconectar = code !== DisconnectReason.loggedOut
      console.log("🔌 Conexión cerrada. Código:", code, "| Reconectar:", debeReconectar)
      if (debeReconectar) {
        setTimeout(() => conectarBot(), 3000)
      } else {
        console.log("❌ Sesión cerrada. Borra ./sessions/main y vuelve a escanear.")
      }
    }

    if (connection === "open") {
      console.log("╔════════════════════════════╗")
      console.log("║  ⚡ GOGETA BOT CONECTADO ⚡  ║")
      console.log("║  👑 Creador: adánzx7       ║")
      console.log("║  🔵 SSJ BLUE MODE          ║")
      console.log("╚════════════════════════════╝")
      console.log("✅ Bot listo. Escribe .menu")
    }
  })

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const m of messages) {
      if (!m.message) continue
      await procesarMensaje(sock, m)
    }
  })

  sock.ev.on("group-participants.update", async (update) => {
    await handleWelcome(sock, update)
  })

  sock.ev.on("error", (e) => console.log("Error sock:", e.message))

  return sock
}

conectarBot()

setInterval(() => {
  console.log("💓 Bot activo - " + new Date().toLocaleTimeString("es-VE", { timeZone: "America/Caracas" }))
}, 1000 * 60 * 30)

process.on("uncaughtException", (e) => console.log("Uncaught:", e.message))
process.on("unhandledRejection", (e) => console.log("Unhandled:", e?.message))