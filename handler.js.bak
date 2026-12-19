import fs from "fs"
import path from "path"
import { pathToFileURL } from "url"
import { config } from "./config.js"

export const commands = new Map()
let loaded = false

export async function loadCommands(dir = "./commands") {
  if (loaded) return
  loaded = true
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f)
    if (fs.statSync(p).isDirectory()) { await loadCommands(p); continue }
    if (!f.endsWith(".js")) continue
    const cmd = (await import(pathToFileURL(p))).default
    commands.set(cmd.name, cmd)
  }
}

export async function handleMessage(sock, m) {
  const text = m.message.conversation || m.message.extendedTextMessage?.text || ""
  if (!text.startsWith(config.prefix)) return
  const [name, ...args] = text.slice(1).trim().split(" ")
  const cmd = commands.get(name.toLowerCase())
  if (!cmd) return
  await cmd.execute(sock, m, { args, config })
}