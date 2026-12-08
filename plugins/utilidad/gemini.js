// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { lux } from '../../src/scrapers/_lux.js'

const VIGENCIA_MS = 30 * 60 * 1000

const conversaciones = new Map()

const sesionDe = (chat) => {
  const previa = conversaciones.get(chat)
  return previa && previa.hasta > Date.now() ? previa.id : undefined
}

export default {
  nombres: ['ia', 'gemini', 'preguntar'],
  reaccion: '🤖',
  categoria: 'utilidad',
  descripcion: 'preguntale lo que quieras a la IA (seguí la conversación respondiendo a su mensaje)',
  uso: 'ia <pregunta>',
  espera: 15,
  ejecutar: async (m) => {
    const texto = (m.argText || m.getQuoted?.()?.text || '').trim()
    if (!texto) return m.reply('Uso: ia ¿por qué el cielo es azul?')
    if (texto.length > 2000) return m.reply('Muy largo, máximo 2000 caracteres.')
    await m.react('⏳').catch(() => {})
    const d = await lux('/api/ai/gemini', { query: texto, id: sesionDe(m.chat) }).catch(() => null)
    if (!d?.response) {
      await m.react('❌').catch(() => {})
      return m.reply('La IA no respondió ahora. Probá de nuevo en un momento.')
    }
    if (d.id) {
      conversaciones.set(m.chat, { id: d.id, hasta: Date.now() + VIGENCIA_MS })
      if (conversaciones.size > 300) {
        for (const [clave, valor] of conversaciones) if (valor.hasta < Date.now()) conversaciones.delete(clave)
      }
    }
    await m.react('✅').catch(() => {})
    await sock.sendText(m.chat, String(d.response).trim().slice(0, 3500), { quoted: m.event })
  }
}
