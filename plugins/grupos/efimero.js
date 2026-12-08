// Zyrix Bot © Axelix09
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

const DURACIONES = { off: 0, '24h': 86400, '7d': 604800, '90d': 7776000 }

export default {
  nombres: ['efimero'],
  reaccion: '⏳',
  ...ADMIN,
  categoria: 'ajustes',
  descripcion: 'mensajes temporales',
  uso: 'efimero 24h|7d|90d|off',
  ejecutar: async (m) => {
    const v = m.args[0]?.toLowerCase()
    if (!(v in DURACIONES)) return m.reply('Uso: efimero 24h | 7d | 90d | off')
    await g.ephemeral(m.chat, DURACIONES[v])
    await m.reply(v === 'off' ? '⏱️ Mensajes temporales desactivados.' : `⏱️ Mensajes temporales: ${v}.`)
  }
}
