export default {
  name: "menu",
  alias: ["help", "menú", "commands"],
  category: "general",
  desc: "Muestra el menú del bot",
  async execute(sock, m, { comandos }) {
    try {
      const jid = m.key.remoteJid
      const sender = m.key.participant || m.key.remoteJid
      const nombre = sender.split("@")[0]

      // Link de tu canal
      const CANAL = "https://whatsapp.com/channel/0029Vb7OVMwJf05bKntqZx1G"

      const texto = 
`╔════════════════════════════╗
║  ⚡ *GOGETA BOT* ⚡  ║
║  🔵 *SSJ BLUE MODE*  ║
║  👑 Creador: *adánzx7*  ║
╚════════════════════════════╝

👋 Hola @${nombre}!
📢 *ÚNETE A NUESTRO CANAL:*
${CANAL}

┏━━━━━━━━━━━━━━━━━━┓
┃  📋 *MENU GENERAL*
┗━━━━━━━━━━━━━━━━━━┛
╠ .menu - Ver este menú
╠ .ping - Velocidad del bot
╠ .welcome - Probar bienvenida

┏━━━━━━━━━━━━━━━━━━┓
┃  🎮 *DIVERSIÓN*
┗━━━━━━━━━━━━━━━━━━┛
╠ .sticker / .s - Foto a sticker
╠ .toimg - Sticker a foto
╠ .tovideo - Sticker animado a video
╠ .brat + texto - Sticker estilo BRAT
╠ .meme - Meme random
╠ .ship @user @user - Ship de pareja
╠ .dado - Lanzar dado

┏━━━━━━━━━━━━━━━━━━┓
┃  📥 *DESCARGAS*
┗━━━━━━━━━━━━━━━━━━┛
╠ .play + nombre - Música YouTube
╠ .play2 + nombre - Video YouTube
╠ .ytmp3 + link - Audio por link YT
╠ .ytmp4 + link - Video por link YT
╠ .tiktok + link - TikTok sin marca
╠ .ig / .instagram + link - Reel IG
╠ .pin + búsqueda - 10 imágenes

┏━━━━━━━━━━━━━━━━━━┓
┃  🤖 *IA*
┗━━━━━━━━━━━━━━━━━━┛
╠ .gogeta + pregunta - Habla con Gogeta

┏━━━━━━━━━━━━━━━━━━┓
┃  🛡️ *ADMIN GRUPO*
┗━━━━━━━━━━━━━━━━━━┛
╠ .kick @user - Expulsar
╠ .promote @user - Hacer admin
╠ .demote @user - Quitar admin

┏━━━━━━━━━━━━━━━━━━┓
┃  👑 *DUEÑO*
┗━━━━━━━━━━━━━━━━━━┛
╠ .update - Actualizar bot

━━━━━━━━━━━━━━━━━━━━
📢 *NO TE PIERDAS NADA:*
🔗 ${CANAL}
👆 *Síguenos en el canal para más comandos y actualizaciones*

💥 *GOGETA BOT - By adánzx7* 💥`

      await sock.sendMessage(jid, {
        text: texto,
        mentions: [sender]
      }, { quoted: m })

    } catch (e) {
      console.log("Error menu:", e)
    }
  }
}