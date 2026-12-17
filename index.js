import makeWASocket, { useMultiFileAuthState, DisconnectReason } from "@whiskeysockets/baileys"
import pino from "pino"
import { handleMessage } from "./handler.js"

const { state, saveCreds } = await useMultiFileAuthState("./session")

let starting = false
let retries = 0
let codeRequested = false

const MAX_RETRIES = 5

async function start() {
  if (starting) return
  starting = true

  const sock = makeWASocket({
    auth: state,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    browser: ["Gogeta-bot", "Chrome", "1.0"]
  })

  sock.ev.on("creds.update", saveCreds)

  sock.ev.on("messages.upsert", async ({ messages }) => {
    const m = messages[0]
    if (!m?.message || m.key.fromMe) return
    try {
      await handleMessage(sock, m)
    } catch (e) {
      console.error("Error en handler:", e?.message || e)
    }
  })

  sock.ev.on("connection.update", ({ connection, lastDisconnect }) => {
    if (connection === "connecting" && !codeRequested && !sock.authState.creds.registered) {
      codeRequested = true
      // El código solo se puede pedir con el socket conectado: con prisa da 428/1006
      setTimeout(async () => {
        try {
          const code = await sock.requestPairingCode("639641354739") // TU NÚMERO SIN +
          console.log("CÓDIGO DE VINCULACIÓN:", code)
        } catch (e) {
          console.error("No se pudo pedir el código de vinculación:", e?.message || e)
          console.error("Espera unos minutos (límite de WhatsApp) y reinicia; no lo pidas en bucle.")
        }
      }, 3000)
    }

    if (connection === "open") {
      retries = 0
      starting = false
      console.log("Conectado a WhatsApp.")
    }

    if (connection === "close") {
      starting = false
      const code = lastDisconnect?.error?.output?.statusCode

      if (code === DisconnectReason.loggedOut) {
        console.error("Sesión cerrada desde el teléfono (logged out). Borra la carpeta ./session y vuelve a vincular.")
        return
      }

      retries++
      if (retries > MAX_RETRIES) {
        console.error(`Demasiados reintentos (${MAX_RETRIES}). Parando para no provocar el límite de WhatsApp (429).`)
        return
      }

      const wait = Math.min(30000, 2000 * retries)
      console.log(`Desconectado (código ${code ?? "?"}). Reintento ${retries}/${MAX_RETRIES} en ${wait / 1000}s...`)
      setTimeout(() => {
        start().catch((e) => console.error("Fallo al reconectar:", e?.message || e))
      }, wait)
    }
  })
}

// El cierre del WebSocket (1006) llega como promesa rechazada sin catch: sin esto el proceso MUERE.
process.on("unhandledRejection", (reason) => {
  console.error("Promesa rechazada sin catch (ignorada, el bot sigue):", reason?.message || reason)
})

start().catch((e) => console.error("Fallo al iniciar:", e?.message || e))
