import fs from "fs"
import path from "path"
import { config } from "./config.js"

const commands = new Map()

const load = async (dir) => {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f)
    if (fs.statSync(p).isDirectory()) { await load(p); continue }
    if (!f.endsWith(".js")) continue
    const cmd = (await import(path.resolve(p))).default
    commands.set(cmd.name, cmd)
    cmd.alias?.forEach(a => commands.set(a, cmd))
  }
}
await load("./commands")

export async function handleMessage(sock, m) {
  const text = m.message.conversation || m.message.extendedTextMessage?.text || ""
  if (!text.startsWith(config.prefix)) return
  const [name, ...args] = text.slice(1).trim().split(" ")
  const cmd = commands.get(name.toLowerCase())
  if (!cmd) return
  await cmd.execute(sock, m, { args, config })
}