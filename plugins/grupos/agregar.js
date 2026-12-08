// Zyrix Bot © Axelix09
import { g, cfg } from '../../src/contexto.js'
import { ADMIN } from './_moderacion.js'

const CODIGOS = (prefijo) => ({
  200: '✅ Agregado al grupo.',
  403: `🔒 Su privacidad no permite agregarlo. Pasale el link con ${prefijo}link.`,
  408: '⏳ Salió hace poco y todavía no se lo puede volver a agregar.',
  409: '🙂 Ya está en el grupo.'
})

export default {
  nombres: ['agregar', 'add'],
  reaccion: '➕',
  ...ADMIN,
  descripcion: 'agrega un número al grupo',
  uso: 'agregar 5491122334455',
  ejecutar: async (m) => {
    const n = (m.args[0] || '').replace(/\D/g, '')
    if (n.length < 8) return m.reply('Uso: agregar 5491122334455')
    const res = await g.add(m.chat, `${n}@s.whatsapp.net`)
    const codigo = String(res?.[0]?.status ?? res?.[0]?.error ?? '200')
    const textos = CODIGOS(cfg.prefijos?.[0] || '')
    return m.reply(textos[codigo] || `No pude agregarlo (código ${codigo}).`)
  }
}