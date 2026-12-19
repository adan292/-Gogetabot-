import { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } from "@whiskeysockets/baileys"
import pino from "pino"
import fs from "fs"
import path from "path"

const subbots = new Map()

async function iniciarSubBot(sockPrincipal, m, numero) {
  const id = numero.replace(/[^0-9]/g, "")
  const carpeta = path.join("./subbots", id)

  if (subbots.has(id)) return sockPrincipal.sendMessage(m.key.remoteJid, { text: "⚡ Ese número ya está conectado como sub-bot" }, { quoted: m })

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

  // Pedir código de vinculación
  if (!subSock.authState.creds.registered) {
    await new Promise(r => setTimeout(r, 2000))
    try {
      const code = await subSock.requestPairingCode(id)
      await sockPrincipal.sendMessage(m.key.remoteJid, { text: `⚡ *CÓDIGO SUB-BOT*\n\nNúmero: +${id}\nCódigo: *${code}*\n\nVe a WhatsApp > Dispositivos vinculados > Vincular con código y ponlo.\nTienes 60 segundos.` }, { quoted: m })
    } catch (e) {
      console.log(e)
      await sockPrincipal.sendMessage(m.key.remoteJid, { text: "No pude generar el código, intenta de nuevo 😅" }, { quoted: m })
    }
  }

  subSock.ev.on("connection.update", async (update) => {
    const { connection, lastDisconnect } = update
    if (connection === "open") {
      await sockPrincipal.sendMessage(m.key.remoteJid, { text: `✅ Sub-bot +${id} conectado correctamente ⚡` }, { quoted: m })
      // Aquí conectas tus comandos al subSock, igual que al principal
      subSock.ev.on("messages.upsert", async ({ messages }) => {
        const msg = messages[0]
        if (!msg.message) return
        // Aquí va tu handler de comandos, le pasas subSock en vez de sock
        console.log("SubBot mensaje:", msg.message?.conversation || msg.message?.extendedTextMessage?.text)
      })
    }
    if (connection === "close") {
      const reason = lastDisconnect?.error?.output?.statusCode
      if (reason !== DisconnectReason.loggedOut) {
        iniciarSubBot(sockPrincipal, m, id)
      } else {
        subbots.delete(id)
        fs.rmSync(carpeta, { recursive: true, force: true })
        await sockPrincipal.sendMessage(m.key.remoteJid, { text: `❌ Sub-bot +${id} cerrado, usa .serbot de nuevo` }, { quoted: m })
      }
    }
  })
}

export default {
  name: "serbot",
  category: "subbot",
  alias: ["jadibot", "subbot", "code", "serbotcode"],
  async execute(sock, m, { args }) {
    const numero = args[0] || m.key.remoteJid.split("@")[0]
    if (!numero) return sock.sendMessage(m.key.remoteJid, { text: "Uso: .serbot 584123456789" }, { quoted: m })
    await sock.sendMessage(m.key.remoteJid, { text: "⚡ Generando código de sub-bot..." }, { quoted: m })
    await iniciarSubBot(sock, m, numero)
  }
}