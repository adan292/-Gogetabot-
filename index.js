import makeWASocket, { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PREFIX = "."
const OWNER = ["639559603767@s.whatsapp.net"]
const BOT_NUMERO = "639641354739" // 👈 TU NÚMERO DEL BOT, SIN + NI ESPACIOS

let crearWelcome = null
try {
  const mod = await import("./utils/welcomeCard.js")
  crearWelcome = mod.crearWelcome
  console.log("✅ WelcomeCard cargado")
} catch (e) {
  console.log("⚠️ WelcomeCard NO cargado:", e.message)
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
  console.log("🔄 Iniciando bot...")
  try {
    await cargarComandos()
    console.log("🔑 Cargando sesión...")
    const { state, saveCreds } = await useMultiFileAuthState("./session")
    
    let version = [2, 3000, 1027934701]
    try {
      const v = await Promise.race([
        fetchLatestBaileysVersion(),
        new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 8000))
      ])
      version = v.version
      console.log("✅ Versión WA:", version.join("."))
    } catch {
      console.log("⚠️ Usando versión de respaldo:", version.join("."))
    }

    const sock = makeWASocket({
      version,
      auth: state,
      logger: pino({ level: "silent" }),
      printQRInTerminal: false, // 👈 SIN QR, SOLO CÓDIGO
      browser: ["GOGETA BOT", "Chrome", "1.0"],
      markOnlineOnConnect: true,
    })
    console.log("✅ Socket creado, esperando conexión...")

    // 👇 CÓDIGO DE 8 DÍGITOS - SOLO SI NO ESTÁ REGISTRADO
    if (!sock.authState.creds.registered) {
      console.log("⏳ Esperando 3 segundos para pedir código...")
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode(BOT_NUMERO)
          console.log(`╔══════════════════════════════════╗`)
          console.log(`║  🔑 TU CÓDIGO: ${code}              ║`)
          console.log(`║  Ponlo en WhatsApp en 30 seg    ║`)
          console.log(`║  WhatsApp > Dispositivos         ║`)
          console.log(`║  vinculados > Vincular con       ║`)
          console.log(`║  número de teléfono             ║`)
          console.log(`╚══════════════════════════════════╝`)
          console.log(`🔑 CÓDIGO: ${code}`)
        } catch (e) {
          console.log("❌ Error pidiendo código:", e.message)
          console.log("👉 Borra la carpeta session y reinicia de nuevo")
        }
      }, 3000)
    }

    sock.ev.on("creds.update", saveCreds)

    sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
      console.log("🔌 Estado conexión:", connection)
      if (connection === "close") {
        const code = lastDisconnect?.error?.output?.statusCode
        const debeReconectar = code !== DisconnectReason.loggedOut
        console.log("❌ Conexión cerrada, código:", code, "Reconectar:", debeReconectar, lastDisconnect?.error?.message)
        if (!debeReconectar) {
          console.log("🚨 SESIÓN CERRADA. BORRA LA CARPETA session Y REINICIA PARA PEDIR CÓDIGO NUEVO.")
          return
        }
        setTimeout(() => iniciar(), 3000)
      }
      if (connection === "open") {
        console.log(`╔════════════════════════════╗`)
        console.log(`║  ⚡ GOGETA BOT CONECTADO ⚡  ║`)
        console.log(`║  🤖 Bot: ${sock.user?.id?.split(":")[0]}       ║`)
        console.log(`║  👑 Creador: adánzx7       ║`)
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
        for (const p of participants) {
          const user = typeof p === "string" ? p : p.id
          if (!user) continue
          const userNum = user.split("@")[0]
          if (action === "add" || action === "remove") {
            const esBienvenida = action === "add"
            const miembro = metadata.participants.find(x => (typeof x.id === "string" ? x.id : x.id?.id) === user)
            let nombre = miembro?.name || userNum
            let fotoBuffer = null
            try {
              const url = await sock.profilePictureUrl(user, "image")
              const res = await fetch(url)
              fotoBuffer = Buffer.from(await res.arrayBuffer())
            } catch {}
            const img = await crearWelcome({ nombre, fotoBuffer, grupoNombre, tipo: esBienvenida ? "bienvenida" : "adios" })
            if (esBienvenida) {
              await sock.sendMessage(id, { image: img, caption: `👋 *BIENVENIDO @${userNum}*\n\n💫 Bienvenido a *${grupoNombre}*\n📜 Lee las reglas\n👑 *GOGETA BOT*`, mentions: [user] })
            } else {
              await sock.sendMessage(id, { image: img, caption: `👋 Se fue @${userNum} de *${grupoNombre}*\n👑 *GOGETA BOT*`, mentions: [user] })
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
        let senderJid = m.key.participant || m.key.remoteJid
        if (!senderJid.includes("@")) senderJid = senderJid + "@s.whatsapp.net"
        const esOwner = OWNER.includes(senderJid) || m.key.fromMe
        console.log(`📩 Comando: ${comandoNombre} | De: ${m.key.id} | Alt: ${senderJid} | Grupo: ${esGrupo} | Owner: ${esOwner}`)
        await cmd.execute(sock, m, { comandoNombre, args, texto, prefix: PREFIX, esGrupo, esOwner, senderJid, jid })
      } catch (e) {
        console.log("Error en mensaje:", e.message)
      }
    })

  } catch (e) {
    console.log("❌ ERROR FATAL AL INICIAR:", e)
    setTimeout(() => iniciar(), 5000)
  }
}

iniciar()