import fs from "fs"
if (!fs.existsSync("./subbots")) fs.mkdirSync("./subbots")
import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys"
import pino from "pino"
import { handleMessage, loadCommands } from "./handler.js"

const { state, saveCreds } = await useMultiFileAuthState("./session")

await loadCommands()
console.log("Comandos cargados")

async function start() {
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: true,
    browser: ["Gogeta-bot", "Chrome", "1.0"]
  })

  if (!sock.authState.creds.registered) {
    const number = "639641354739" // TU NUMERO SIN +
    const code = await sock.requestPairingCode(number)
    console.log("CODIGO DE VINCULACION:", code)
  }

  sock.ev.on("creds.update", saveCreds)

sock.ev.on("messages.upsert", async ({ messages }) => {
  const m = messages[0]
  console.log("MENSAJE RECIBIDO:", m.key.fromMe, m.key.remoteJid, "TIPO:", Object.keys(m.message || {}))
  if (!m.message || m.key.fromMe) return
  try {
    await handleMessage(sock, m)
  } catch (e) {
    console.log("ERROR EN COMANDO:", e)
  }
})

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    console.log("CONEXION:", connection)
    if (connection === "open") console.log("Conectado a WhatsApp.")
    if (connection === "close" && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
  })
}
start()