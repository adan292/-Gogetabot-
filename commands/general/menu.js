import os from "os"

export default {
  name: "menu",
  alias: ["help", "ayuda", "comandos", "gogeta"],
  category: "general",
  desc: "Menú principal Gogeta",

  async execute(sock, m, { prefix }) {
    const jid = m.key.remoteJid
    const sender = m.key.participant || m.key.remoteJid
    const nombre = m.pushName || sender.split("@")[0]

    // Tiempo activo
    const up = process.uptime()
    const h = Math.floor(up / 3600)
    const min = Math.floor((up % 3600) / 60)
    const seg = Math.floor(up % 60)
    const uptime = `${h}h ${min}m ${seg}s`

    // Hora Filipinas
    const hora = new Date().toLocaleTimeString("es-ES", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit" })
    const fecha = new Date().toLocaleDateString("es-ES", { timeZone: "Asia/Manila", day: "2-digit", month: "long", year: "numeric" })

    const totalCmd = 22

    const menu = `
╭━━━━━━━━━━━━━━━━━━━━━━━━━━╮
┃  ⚡ 𝐆𝐎𝐆𝐄𝐓𝐀 𝐁𝐎𝐓 ⚡
┃  🔵 𝙎𝙐𝙋𝙀𝙍 𝙎𝘼𝙄𝙔𝘼𝙉 𝘽𝙇𝙐𝙀
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯

╭─「 👤 𝐔𝐒𝐔𝐀𝐑𝐈𝐎 」
│  ✦ Nombre: ${nombre}
│  ✦ Número: +${sender.split("@")[0]}
│  ✦ Modo: ${jid.endsWith("@g.us") ? "Grupo 👥" : "Privado 💬"}
╰─────────────────────╯

╭─「 🤖 𝐈𝐍𝐅𝐎 𝐁𝐎𝐓 」
│  ✦ Creador: adánzx7
│  ✦ Dueño: +63 955 960 3767
│  ✦ Prefijo: ${prefix}
│  ✦ Comandos: ${totalCmd}
│  ✦ Activo: ${uptime}
│  ✦ Hora: ${hora} 🇵🇭
│  ✦ Fecha: ${fecha}
│  ✦ Plataforma: ${os.platform()} | RAM: ${(os.freemem() / 1024 / 1024).toFixed(0)}MB libre
╰─────────────────────╯

┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  🎭  𝐃𝐈𝐕𝐄𝐑𝐒𝐈Ó𝐍
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┃
┃  ➤ ${prefix}brat <texto> — Texto brat
┃  ➤ ${prefix}bratv <texto> — Brat video
┃  ➤ ${prefix}happy — Gif feliz
┃  ➤ ${prefix}meme — Meme random
┃  ➤ ${prefix}ship @1 @2 — Shippeo ❤️
┃  ➤ ${prefix}dado — Tira un dado 🎲
┃  ➤ ${prefix}sticker — Foto a sticker
┃  ➤ ${prefix}toimg — Sticker a imagen
┃  ➤ ${prefix}tovideo — Sticker a video
┃

┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  📥  𝐃𝐄𝐒𝐂𝐀𝐑𝐆𝐀𝐒
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┃
┃  ➤ ${prefix}play2 <canción> — Música YT
┃  ➤ ${prefix}ytmp3 <link> — YT a MP3
┃  ➤ ${prefix}ytmp4 <link> — YT a MP4
┃  ➤ ${prefix}tiktok <link> — TikTok sin marca
┃  ➤ ${prefix}instagram <link> — IG Reels
┃  ➤ ${prefix}pin <link> — Pinterest
┃

┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  👥  𝐆𝐑𝐔𝐏𝐎𝐒
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┃
┃  ➤ ${prefix}welcome on/off — Bienvenida
┃  ➤ ${prefix}welcome test — Probar welcome
┃  ➤ ${prefix}kick @user — Expulsar
┃  ➤ ${prefix}id — Ver ID del grupo
┃

┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  🧠  𝐈𝐀 & 𝐆𝐄𝐍𝐄𝐑𝐀𝐋
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┃
┃  ➤ ${prefix}gogeta <pregunta> — Habla con Gogeta
┃  ➤ ${prefix}ping — Velocidad del bot
┃  ➤ ${prefix}menu — Este menú
┃

┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  👑  𝐎𝐖𝐍𝐄𝐑
┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛
┃
┃  ➤ ${prefix}update — Actualizar bot
┃

╭━━━━━━━━━━━━━━━━━━━━━━━━━━╮
┃  💙 "¡Soy Gogeta, el guerrero
┃  definitivo! ¿Listo para pelear?"
┃
┃  📢 Canal: t.me/adanzx7
┃  💬 Soporte: +63 955 960 3767
╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯
`.trim()

    // Intenta mandar con imagen de Gogeta si existe
    try {
      const fs = await import("fs")
      if (fs.existsSync("./media/welcome-bg.jpg")) {
        return await sock.sendMessage(jid, {
          image: fs.readFileSync("./media/welcome-bg.jpg"),
          caption: menu
        }, { quoted: m })
      }
    } catch {}

    return await sock.sendMessage(jid, { text: menu }, { quoted: m })
  }
}