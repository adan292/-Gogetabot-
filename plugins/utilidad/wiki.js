// Zyrix Bot © Axelix09
import { negrita, tarjeta, recortar } from '../../src/ui.js'
import { pedirJson } from '../../src/util.js'
import { CAT } from './_extras.js'

export default {
  nombres: ['wiki', 'wikipedia'],
  reaccion: '📚',
  ...CAT,
  descripcion: 'resumen de Wikipedia',
  uso: 'wiki tema',
  espera: 8,
  ejecutar: async (m) => {
    if (!m.argText) return m.reply('Uso: wiki Albert Einstein')
    const d = await pedirJson(`https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(m.argText)}`).catch(() => null)
    if (!d?.extract) return m.reply('No encontré nada sobre eso 🤔')
    if (d.type === 'disambiguation') return m.reply(`Hay muchos resultados para ${negrita(d.title)} 🤔 Probá con algo más específico.`)
    await m.reply(`${tarjeta(d.title, [recortar(d.extract, 600)])}\n${d.content_urls?.desktop?.page || ''}`.trim())
  }
}
