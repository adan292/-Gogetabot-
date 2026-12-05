// Zyrix Bot © Axelix09
import { dinero, ranking } from '../../src/economia.js'
import { arroba } from '../../src/ui.js'
import { CAT, titulo, pista } from './_economia.js'

export default {
  nombres: ['ranking', 'topricos'],
  ...CAT,
  descripcion: 'top 10 de monedas (mano + banco)',
  ejecutar: (m) => {
    const filas = ranking(10)
    if (!filas.length) return m.reply('Todavía nadie tiene monedas. Probá diario 🎁')
    const medallas = ['🥇', '🥈', '🥉']
    const jids = filas.map(([id]) => `${id}@s.whatsapp.net`)
    const lider = filas[0][1].total || 1
    const bloques = filas.map(([, f], i) => `${medallas[i] || `${i + 1}.`} ${arroba(jids[i])}\n> ${pista(f.total, lider)}  ${dinero(f.total)}`)
    return m.say(`${titulo('🏆', 'LOS MÁS RICOS', 'mano + banco')}\n\n${bloques.join('\n')}`, { mentions: jids })
  }
}
