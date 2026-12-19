export default {
  name: "menu",
  category: "general",
  alias: ["help", "ayuda", "menú", "commands"],

  async execute(sock, m, { comandos }) {
    const jid = m.key.remoteJid
    const nombre = m.pushName || "Usuario"
    const hora = new Date().toLocaleTimeString("es-VE", { hour: "2-digit", minute: "2-digit" })

    // Agrupar comandos por categoría
    const categorias = {}
    for (const [nombreCmd, cmd] of comandos) {
      // Evitar duplicados por alias
      if (cmd.name !== nombreCmd) continue
      const cat = (cmd.category || "otros").toLowerCase()
      if (!categorias[cat]) categorias[cat] = []
      categorias[cat].push(cmd.name)
    }

    const iconos = {
      general: "🌐",
      ia: "🤖",
      subbot: "⚡",
      grupo: "👥",
      fun: "🎮",
      descargas: "📥",
      admin: "🛡️",
      owner: "👑",
      otros: "✨"
    }

    let textoCategorias = ""
    for (const cat in categorias) {
      const icono = iconos[cat] || "✨"
      const titulo = cat.toUpperCase()
      textoCategorias += `╭─ ${icono} *${titulo}* ─╮\n`
      for (const c of categorias[cat]) {
        textoCategorias += `│ ✦ .${c}\n`
      }
      textoCategorias += `╰──────────────╯\n\n`
    }

    const texto = `
╭━━━━━━━━━━━━━━━━━━╮
┃  ⚡ *GOGETA BOT* ⚡  ┃
┃   *SSJ BLUE MODE*   ┃
╰━━━━━━━━━━━━━━━━━━╯

╭─👤 *USUARIO*─╮
│ Nombre: ${nombre}
│ Hora: ${hora}
│ Prefijo: .
│ Bot: Activo ✅
╰─────────────╯

╭─📜 *COMANDOS*─╮
│
${textoCategorias}╰─────────────╯

╭─⚡ *SUB-BOTS*─╮
│ .serbot +584...
│ .delsubbot +584...
│ Conecta tu número
│ como sub-bot ⚡
╰─────────────╯

╭─👑 *CREADOR*─╮
│ Gogeta Bot
│ by Sakurajima
╰─────────────╯

> ✦ *Escribe .menu para ver esto*
> ✦ *Escribe .gogeta + tu pregunta*
> ✦ *Dale con todo, guerrero* 💥
`