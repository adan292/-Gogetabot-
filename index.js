import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, makeCacheableSignalKeyStore, jidNormalizedUser } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"
import { handleWelcome } from "./events/welcome.js"
import { OWNER_NUMBER, BOT_NUMBER, BOT_NAME, CREADOR, PREFIX, CANAL, PIXABAY_API_KEY } from "./config.js"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 🤖 NÚMERO DEL BOT - el que se vincula con código
const NUMERO_PARA_VINCULAR = BOT_NUMBER // 639641354739

if (!fs.existsSync("./media")) fs.mkdirSync("./media", { recursive: true })
if (!fs.existsSync("./sessions")) fs.mkdirSync("./sessions", { recursive: true })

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
    if (!texto.startsWith(PREFIX)) return

    const args = texto.slice(1).trim().split(/ +/)
    const comandoNombre = args.shift().toLowerCase()
    const cmd = comandos.get(comandoNombre)
    if (!cmd) return

    const jid = m.key.remoteJid
    const esGrupo = jid.endsWith("@g.us")
    const sender = m.key.participant || m.key.remoteJid
    const senderAlt = m.key.participantAlt || m.key.remoteJidAlt || ""
    const numeroSender = sender.split("@")[0].replace(/[^0-9]/g, "")
    const numeroSenderAlt = senderAlt ? senderAlt.split("@")[0].replace(/[^0-9]/g, "") : ""
    const jidSender = m.key.remoteJid || ""

    // 👑 DUEÑO - arreglo LID: WhatsApp a veces manda LID en vez de número
    // Tu número: +63 955 960 3767
    const isOwner = m.key.fromMe ||
      numeroSender === OWNER_NUMBER ||
      numeroSenderAlt === OWNER_NUMBER ||
      sender.includes(OWNER_NUMBER) ||
      senderAlt.includes(OWNER_NUMBER) ||
      jidSender.includes(OWNER_NUMBER)

    // Log para ver si te detecta bien
    console.log("📩 Comando: " + comandoNombre + " | De: " + numeroSender + " | Alt: " + numeroSenderAlt + " | Grupo: " + esGrupo + " | Owner: " + isOwner)
    if (comandoNombre === "update" || comandoNombre === "id") {
      console.log("🔍 DEBUG DUEÑO | sender:", sender, "| alt:", senderAlt, "| remoteJid:", jidSender, "| pushName:", m.pushName, "| fromMe:", m.key.fromMe)
    }

    let metadata = null
    let isAdmin = false
    let isBotAdmin = false
    if (esGrupo) {
      try {
        metadata = await sock.groupMetadata(jid)
        const participante = metadata.participants.find(p => p.id === sender || p.id === senderAlt || p.lid === sender || p.lid === senderAlt)
        isAdmin = participante?.admin === "admin" || participante?.admin === "superadmin"
        const botId = jidNormalizedUser(sock.user.id)
        const botPart = metadata.participants.find(p => p.id === botId)
        isBotAdmin = botPart?.admin === "admin" || botPart?.admin === "superadmin"
      } catch {}
    }

    if (cmd.category === "owner" && !isOwner) {
      await sock.sendMessage(jid, { text: "❌ Este comando solo lo puede usar el dueño 👑\n\nDueño: +63 955 960 3767\n\nTu ID: " + sender + "\nManda .id para ver tu ID real" }, { quoted: m })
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
      prefix: PREFIX,
      botName: BOT_NAME,
      creador: CREADOR,
      canal: CANAL,
      pixabayKey: PIXABAY_API_KEY,
      ownerNumber: OWNER_NUMBER,
      botNumber: BOT_NUMBER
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
    browser: [BOT_NAME, "Chrome", "1.0.0"],
    markOnlineOnConnect: true,
    syncFullHistory: false
  })

  sock.ev.on("creds.update", saveCreds)

  // ===== CODIGO DE 8 DIGITOS PARA EL BOT =====
  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(NUMERO_PARA_VINCULAR)
        console.log("╔══════════════════════════════╗")
        console.log("║  🔑 TU CODIGO DE VINCULACION  ║")
        console.log("║                                ║")
        console.log("║  🤖 Bot: 639641354739         ║")
        console.log("║  👉  " + code + "  👈  ║")
        console.log("║                                ║")
        console.log("║  Ponlo en WhatsApp del BOT >   ║")
        console.log("║  Dispositivos vinculados >     ║")
        console.log("║  Vincular con numero          ║")
        console.log("╚══════════════════════════════╝")
      } catch (e) {
        console.log("❌ Error pidiendo codigo:", e.message)
      }
    }, 3000)
  }

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update

    if (connection === "close") {
      const code = lastDisconnect?.error?.output?.statusCode
      const debeReconectar = code !== DisconnectReason.loggedOut
      console.log("🔌 Conexión cerrada. Código:", code, "| Reconectar:", debeReconectar)
      if (debeReconectar) {
        setTimeout(() => conectarBot(), 3000)
      } else {
        console.log("❌ Sesión cerrada. Borra ./sessions/main y vuelve a vincular con codigo.")
      }
    }

    if (connection === "open") {
      console.log("╔════════════════════════════╗")
      console.log("║  ⚡ " + BOT_NAME + " CONECTADO ⚡  ║")
      console.log("║  🤖 Bot: 639641354739       ║")
      console.log("║  👑 Dueño: +63 955 960 3767  ║")
      console.log("║  👑 Creador: " + CREADOR + "       ║")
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

  // ===== BIENVENIDA AUTOMATICA =====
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