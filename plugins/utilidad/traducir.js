// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { pedirJson } from '../../src/util.js'

const IDIOMAS = ['es', 'en', 'pt', 'fr', 'it', 'de', 'ja', 'ko', 'zh', 'ru', 'ar', 'nl', 'pl', 'tr', 'hi', 'sv', 'el', 'la']

export default {
  nombres: ['traducir', 'tr'],
  reaccion: '🌐',
  descripcion: 'traduce un texto (por defecto desde español)',
  uso: 'traducir en hola',
  categoria: 'utilidad',
  espera: 8,
  ejecutar: async (m) => {
    const [par, ...resto] = m.args
    const [primero, segundo] = String(par || '').toLowerCase().split('>')
    const destino = segundo || primero
    const origen = segundo ? primero : destino === 'es' ? 'en' : 'es'
    const texto = resto.join(' ') || m.getQuoted?.()?.text
    if (!IDIOMAS.includes(destino) || !IDIOMAS.includes(origen) || !texto) return m.reply(`Uso: traducir en hola mundo\n_También: traducir en>es hello. Idiomas: ${IDIOMAS.join(' ')}_`)
    if (texto.length > 400) return m.reply('Es muy largo, máximo 400 caracteres.')
    const d = await pedirJson(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(texto)}&langpair=${origen}|${destino}`).catch(() => null)
    const traduccion = d?.responseData?.translatedText
    if (!traduccion || Number(d.responseStatus) !== 200) return m.reply('No pude traducir ahora. Probá de nuevo en un rato.')
    return m.reply(`🌐 ${negrita(`${origen} → ${destino}`)}\n${traduccion}`)
  }
}
