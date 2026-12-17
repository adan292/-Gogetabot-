import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import { handleMessage } from "./handler.js"

const { state, saveCreds } = await useMultiFileAuthState("./session")

async function start() {
  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["Gogeta-bot", "Chrome", "1.0"]
  })

  if (!sock.authState.creds.registered) {
    const number = "639641354739" // TU NÚMERO SIN +
    const code = await sock.requestPairingCode(number)
    console.log("CÓDIGO DE VINCULACIÓN:", code)
  }

  sock.ev.on("creds.update", saveCreds)
  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m.message || m.key.fromMe) return
    await handleMessage(sock, m)
  })

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "close" && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) start()
  })
}
start()