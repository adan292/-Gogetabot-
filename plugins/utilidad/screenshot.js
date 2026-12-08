// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { luxBin } from '../../src/scrapers/_lux.js'
import { recortar } from '../../src/ui.js'
import { extraerUrl } from '../descargas/_descarga.js'

export default {
  nombres: ['screenshot', 'ss', 'captura'],
  reaccion: '📸',
  categoria: 'utilidad',
  descripcion: 'capturá cómo se ve una página web',
  uso: 'screenshot https://ejemplo.com',
  espera: 20,
  ejecutar: async (m) => {
    const url = extraerUrl(m)
    if (!url) return m.reply('Uso: screenshot https://ejemplo.com')
    await m.react('⏳').catch(() => {})
    const imagen = await luxBin('/api/tools/screenshot', { url }).catch((e) => {
      m.reply(`No pude capturar la página. ${e.message}`.slice(0, 200))
      return null
    })
    if (!imagen) { await m.react('❌').catch(() => {}); return }
    try {
      await sock.sendImage(m.chat, imagen, { caption: `🌐 ${recortar(url, 90)}`, quoted: m.event })
      await m.react('✅').catch(() => {})
    } catch {
      await m.react('❌').catch(() => {})
      await m.reply('La captura salió pero no pude mandarla. Probá de nuevo.')
    }
  }
}
