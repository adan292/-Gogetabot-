// Zyrix Bot © Axelix09
import { tarjeta, cursiva } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { g } from '../../src/contexto.js'
import { SOLO_ADMIN } from './_moderacion.js'

export default {
  nombres: ['solicitudes'],
  reaccion: '📥',
  ...SOLO_ADMIN,
  categoria: 'moderacion',
  descripcion: 'solicitudes pendientes para entrar',
  ejecutar: async (m) => {
    const lista = await g.requests(m.chat)
    if (!lista.length) return m.reply('No hay solicitudes pendientes 🎉')
    return m.reply(`${tarjeta(`Solicitudes (${lista.length})`, lista.slice(0, 30).map((r) => `• ${usuario(r.jid)}`))}\n${cursiva('Usá aprobar todas o rechazar todas')}`)
  }
}
