// Zyrix Bot © Axelix09
import { dinero, ranking } from '../../src/economia.js'
import { identidad, humanos } from '../../src/util.js'
import { arroba } from '../../src/ui.js'
import { sock, bot } from '../../src/contexto.js'
import { CAT, titulo, pista } from './_economia.js'

export default {
  nombres: ['ranking', 'topricos'],
  reaccion: '🏆',
  ...CAT,
  descripcion: 'top 10 de monedas (del grupo si estás en uno)',
  ejecutar: async (m) => {
    let filas = ranking(10)
    let detalle = 'mano + banco'
    if (m.isGroup) {
      const meta = await m.group()
      const miembros = new Set(humanos(bot.sock, meta).map((p) => identidad(sock, p.id)))
      filas = ranking(9999).filter(([id]) => miembros.has(id)).slice(0, 10)
      detalle = 'top del grupo'
    }
    if (!filas.length) return m.reply('Todavía nadie tiene monedas. Probá diario 🎁')
    const medallas = ['🥇', '🥈', '🥉']
    const jids = filas.map(([id]) => `${id}@s.whatsapp.net`)
    const lider = filas[0][1].total || 1
    const bloques = filas.map(([, f], i) => `${medallas[i] || `${i + 1}.`} ${arroba(jids[i])}\n> ${pista(f.total, lider)}  ${dinero(f.total)}`)
    return m.say(`${titulo('🏆', 'LOS MÁS RICOS', detalle)}\n\n${bloques.join('\n')}`, { mentions: jids })
  }
}
