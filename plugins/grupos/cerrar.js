// Zyrix Bot © Axelix09
import { tiempo } from '../../src/util.js'
import { cambiar } from '../../src/settings.js'
import { duracion } from '../../src/ui.js'
import { g } from '../../src/contexto.js'
import { ADMIN } from './_admin.js'

const MAX_CIERRE = 7 * 86400000

export default {
  nombres: ['cerrar'],
  reaccion: '🔒',
  ...ADMIN,
  descripcion: 'solo admins hablan (con tiempo opcional)',
  uso: 'cerrar [30m|2h|1d]',
  ejecutar: async (m) => {
    const ms = m.args[0] ? tiempo(m.args[0]) : 0
    if (m.args[0] && !ms) return m.reply('Uso: cerrar [30m | 2h | 1d]\n_Sin tiempo queda cerrado hasta que uses abrir._')
    if (ms > MAX_CIERRE) return m.reply('El máximo son 7 días.')
    await g.onlyAdminsTalk(m.chat)
    cambiar(m.chat, 'reabrir', ms ? Date.now() + ms : undefined)
    await m.reply(ms ? `🔒 Grupo cerrado por ${duracion(ms)}: solo hablan admins. Después lo abro solo.` : '🔒 Grupo cerrado: solo hablan admins.')
  }
}
