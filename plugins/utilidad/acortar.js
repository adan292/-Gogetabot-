// Zyrix Bot © Axelix09
import { tarjeta, cursiva } from '../../src/ui.js'
import { lux } from '../../src/scrapers/_lux.js'
import { extraerUrl } from '../descargas/_descarga.js'

export default {
  nombres: ['acortar', 'shorturl', 'short'],
  reaccion: '✂️',
  categoria: 'utilidad',
  descripcion: 'acortá un enlace largo',
  uso: 'acortar <enlace>',
  espera: 8,
  ejecutar: async (m) => {
    const url = extraerUrl(m)
    if (!url) return m.reply('Uso: acortar https://ejemplo.com/enlace/muy/largo')
    const d = await lux('/api/tools/shorturl', { url }).catch(() => null)
    if (!d?.short) return m.reply('No pude acortar ese enlace. Probá de nuevo en unos minutos.')
    await m.reply(tarjeta('Enlace acortado', [d.short, cursiva(`vía ${d.source || 'is.gd'}`)]))
  }
}
