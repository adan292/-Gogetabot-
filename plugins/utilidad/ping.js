// Zyrix Bot © Axelix09
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['ping', 'p'],
  reaccion: '📶',
  descripcion: 'latencia del bot',
  categoria: 'utilidad',
  ejecutar: async (m) => {
    const t = Date.now()
    const r = await m.reply('🏓 Pong...')
    await bot.sock.sendEdit(m.chat, r.key, `🏓 Pong! ${Date.now() - t} ms`).catch(() => {})
  }
}
