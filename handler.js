import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"
import { config } from "./config.js"

export const commands = new Map()
let loaded = false

export async function loadCommands(dir = "./commands") {
  if (loaded) return
  loaded = true

  const cargar = async (carpeta) => {
    for (const f of fs.readdirSync(carpeta)) {
      const p = path.join(carpeta, f)
      if (fs.statSync(p).isDirectory()) { await cargar(p); continue }
      if (!f.endsWith(".js")) continue
      const cmd = (await import(pathToFileURL(p))).default
      commands.set(cmd.name, cmd)
      console.log("Comando cargado:", cmd.name, "|", cmd.category)
    }
  }

  await cargar(dir)
}

function getText(m) {
  let msg = m.message
  if (msg?.ephemeralMessage) msg = msg.ephemeralMessage.message
  if (msg?.viewOnceMessage) msg = msg.viewOnceMessage.message
  if (msg?.viewOnceMessageV2) msg = msg.viewOnceMessageV2.message
  return msg?.conversation || msg?.extendedTextMessage?.text || msg?.imageMessage?.caption || msg?.videoMessage?.caption || ""
}

export async function handleMessage(sock, m) {
  const text = getText(m)
  console.log("TEXTO:", JSON.stringify(text))
  if (!text.startsWith(config.prefix)) return
  const [name, ...args] = text.slice(1).trim().split(" ")
  const cmd = commands.get(name.toLowerCase())
  console.log("COMANDO BUSCADO:", name, "ENCONTRADO:", !!cmd)
  if (!cmd) return
  await cmd.execute(sock, m, { args, config })
}