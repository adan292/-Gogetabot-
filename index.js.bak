import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"

const comandos = new Map()
const subbots = new Map()
const subbotsPendientes = new Map()

async function cargarComandos() {
  const base = "./commands"
  if (!fs.existsSync(base)) fs.mkdirSync(base, { recursive: true })
  const carpetas = fs.readdirSync(base)
  for (const carpeta of carpetas) {
    const rutaCarpeta = path.join(base, carpeta)
    if (!fs.statSync(rutaCarpeta).isDirectory()) continue
    const archivos = fs.readdirSync(rutaCarpeta).filter(f => f.endsWith(".js"))
    for (const archivo of archivos) {
      const ruta = path.resolve(rutaCarpeta, archivo)
      try {
        const mod = await import(pathToFileURL(ruta).href)
        const cmd = mod.default
        if (!cmd?.name) continue
        comandos.set(cmd.name, cmd)
        if (cmd.alias) cmd.alias.forEach(a => comandos.set(a, cmd))
        console.log(`✅ Comando cargado: ${cmd.name}`)
      } catch (e) {
        console.log("Error comando", archivo, e.message)
      }
    }
  }
}

async function manejarMensaje(sock, msg, esSubBot = false) {
  if (!msg.message) return
  const texto = msg.message?.conversation || msg.message?.extendedTextMessage?.text || msg.message?.imageMessage?.caption || msg.message?.videoMessage?.caption || ""
  if (!texto.startsWith(".")) return

  const args = texto.slice(1).trim().split(/ +/)
  const nombreCmd = args.shift().toLowerCase()
  const cmd = comandos.get(nombreCmd)
  if (!cmd) return

  const jid = msg.key.remoteJid
  try {
    await cmd.execute(sock, msg, { args, comandos, prefix: ".", esSubBot, subbots, iniciarSubBot })
  } catch (e) {
    console.log("Error en comando", nombreCmd, e)
    await sock.sendMessage(jid, { text: "Hubo un error con ese comando 😅" }, { quoted: msg })
  }
}

async function borrarSubBotPorTiempo(id, sockPrincipal, jidQueLoPidio) {
  const carpeta = path.join("./subbots", id)
  try {
    const subSock = subbots.get(id)
    if (subSock) {
      try { await subSock.logout().catch(() => {}) } catch {}
      try { subSock.ws?.close() } catch {}
    }
    subbots.delete(id)
    subbotsPendientes.delete(id)
    if (fs.existsSync(carpeta)) fs.rmSync(carpeta, { recursive: true, force: true })
    console.log(`🗑️ Sub-bot +${id} borrado por no vincular en 2 min`)
    if (sockPrincipal && jidQueLoPidio) {
      await sockPrincipal.sendMessage(jidQueLoPidio, { text: `⏰ Se acabaron los 2 minutos, se borró la sesión de +${id}.\nUsa .serbot ${id} de nuevo para otro código.` })
    }
  } catch (e) {
    console.log("Error borrando subbot por tiempo:", e.message)
  }
}

async function iniciarSubBot(sockPrincipal, m, numero) {
  const id = numero.replace(/[^0-9]/g, "")
  const carpeta = path.join("./subbots", id)
  const jidQueLoPidio = m.key.remoteJid
  const numeroQueLoPidio = m.key.participant || m.key.remoteJid.split("@")[0]

  if (subbots.has(id)) return sockPrincipal.sendMessage(jidQueLoPidio, { text: "⚡ Ese número ya está conectado como sub-bot" }, { quoted: m })

  if (subbotsPendientes.has(id)) {
    clearTimeout(subbotsPendientes.get(id).timer)
    await borrarSubBotPorTiempo(id, null, null)
  }

  if (!fs.existsSync(carpeta)) fs.mkdirSync(carpeta, { recursive: true })

  const { state, saveCreds } = await useMultiFileAuthState(carpeta)
  const { version } = await fetchLatestBaileysVersion()

  const subSock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["Gogeta SubBot", "Chrome", "1.0"]
  })

  subbots.set(id, subSock)
  subSock.ev.on("creds.update", saveCreds)

  const timer = setTimeout(() => {
    if (subbots.has(id) && subbotsPendientes.has(id)) {
      borrarSubBotPorTiempo(id, sockPrincipal, jidQueLoPidio)
    }
  }, 2 * 60 * 1000)

  subbotsPendientes.set(id, { timer, jidQueLoPidio, numeroQueLoPidio })
  console.log(`⏰ Sub-bot +${id} pedido por ${numeroQueLoPidio}, se borrará en 2 min si no se vincula`)

  if (!subSock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 2000))
    try {
      const code = await subSock.requestPairingCode(id)
      await sockPrincipal.sendMessage(jidQueLoPidio, { text: `⚡ *CÓDIGO SUB-BOT*\n\nNúmero: +${id}\nPedido por: @${numeroQueLoPidio}\nCódigo: *${code}*\n\nWhatsApp > Dispositivos vinculados > Vincular con código\n⏰ Tienes 2 minutos, si no lo metes se borra solo.` }, { quoted: m })
    } catch (e) {
      console.log(e)
      clearTimeout(timer)
      await borrarSubBotPorTiempo(id, sockPrincipal, jidQueLoPidio)
      await sockPrincipal.sendMessage(jidQueLoPidio, { text: "No pude generar el código, intenta de nuevo 😅" }, { quoted: m })
    }
  } else {
    clearTimeout(timer)
    subbotsPendientes.delete(id)
  }

  subSock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (msg.key.fromMe) continue
      await manejarMensaje(subSock, msg, true)
    }
  })

  subSock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update
    if (connection === "open") {
      if (subbotsPendientes.has(id)) {
        clearTimeout(subbotsPendientes.get(id).timer)
        subbotsPendientes.delete(id)
      }
      console.log(`✅ Sub-bot +${id} conectado`)
      await sockPrincipal.sendMessage(jidQueLoPidio, { text: `✅ Sub-bot +${id} conectado correctamente ⚡\nYa no se borrará.` }, { quoted: m })
    }
    if (connection === "close") {
      const reason = lastDisconnect?.error?.output?.statusCode
      if (subbotsPendientes.has(id)) return
      if (reason !== DisconnectReason.loggedOut) {
        console.log(`Reconectando sub-bot ${id}...`)
        subbots.delete(id)
        setTimeout(() => iniciarSubBot(sockPrincipal, m, id), 3000)
      } else {
        subbots.delete(id)
        if (fs.existsSync(carpeta)) fs.rmSync(carpeta, { recursive: true, force: true })
        await sockPrincipal.sendMessage(jidQueLoPidio, { text: `❌ Sub-bot +${id} cerrado, usa .serbot de nuevo` }, { quoted: m })
      }
    }
  })
}

async function iniciarBot() {
  await cargarComandos()
  if (!fs.existsSync("./subbots")) fs.mkdirSync("./subbots")
  if (!fs.existsSync("./session")) fs.mkdirSync("./session")

  const { state, saveCreds } = await useMultiFileAuthState("./session")
  const { version } = await fetchLatestBaileysVersion()

  const sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    browser: ["Gogeta Bot", "Chrome", "1.0"]
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("messages.upsert", async ({ messages }) => {
    for (const msg of messages) {
      if (msg.key.fromMe) continue
      await manejarMensaje(sock, msg, false)
    }
  })

  sock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update
    if (connection === "open") console.log("✅ BOT PRINCIPAL CONECTADO ⚡")
    if (connection === "close") {
      const reason = lastDisconnect?.error?.output?.statusCode
      if (reason !== DisconnectReason.loggedOut) {
        console.log("Reconectando bot principal...")
        setTimeout(iniciarBot, 3000)
      } else {
        console.log("Sesión cerrada, borra la carpeta ./session y vuelve a vincular")
      }
    }
  })
}

iniciarBot()