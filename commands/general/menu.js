export default {
  name: "menu",
  category: "general",
  async execute(sock, m) {
    await sock.sendMessage(m.key.remoteJid, {
      video: { url: "https://media.giphy.com/media/3kHGapiBbIMKhgKH2N/giphy.gif" },
      gifPlayback: true,
      caption: `⚡ *GOGETA-BOT - MENÚ* ⚡\n\n*GENERAL*\n• .ping\n• .menu\n\n*FUN*\n• .dado\n• .ship\n• .meme\n\n*DESCARGAS*\n• .play\n• .tiktok\n\n*IA*\n• .gogeta\n\n*ADMIN*\n• .kick`
    }, { quoted: m })
  }
}