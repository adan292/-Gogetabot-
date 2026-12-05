// Zyrix Bot © Axelix09
import { arroba, chica, negrita, fuenteTitulo } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { limites, tablaSemana, tablaGlobal, semanaDe, diasParaCerrar } from '../../src/juegos.js'
import { normalizar } from '../../src/util.js'
import { pista } from './_juegos.js'

const MEDALLAS = ['🥇', '🥈', '🥉']

export default {
  nombres: ['rankjuegos', 'topjuegos', 'rankingjuegos'],
  descripcion: 'ranking semanal de juegos del grupo (premia a los 3 primeros)',
  uso: 'rankjuegos [global]',
  categoria: 'juegos',
  espera: 5,
  ejecutar: (m) => {
    const esGrupo = String(m.chat).endsWith('@g.us')
    const global = !esGrupo || normalizar(m.args[0]).trim() === 'global'
    const filas = global
      ? tablaGlobal(10).map(([id, t]) => ({ id, valor: t.total, detalle: `${t.aciertos} aciertos · ${t.victorias} victorias` }))
      : tablaSemana(m.chat, 10).map(([id, p]) => ({ id, valor: p.puntos, detalle: `${p.puntos} pts · ${p.aciertos} aciertos · ${p.victorias} victorias` }))
    if (!filas.length) return m.reply(global ? 'Todavía nadie jugó 🎮' : 'Esta semana todavía no hay puntos. ¡Jueguen algo! 🎮')
    const jids = filas.map((f) => `${f.id}@s.whatsapp.net`)
    const lider = filas[0].valor || 1
    const bloques = filas.map((f, i) => `${MEDALLAS[i] || `${i + 1}.`} ${arroba(jids[i])}\n> ${pista(f.valor, lider)}  ${chica(f.detalle)}`)
    const encabezado = global ? `🏆 ${negrita(fuenteTitulo('Ranking global de juegos'))}\n${chica('aciertos + 3 por victoria')}` : `🏆 ${negrita(fuenteTitulo('Ranking semanal de juegos'))}\n${chica(`semana del ${semanaDe(m.chat)}  ·  cierra en ${diasParaCerrar()} ${diasParaCerrar() === 1 ? 'día' : 'días'}`)}`
    const premios = limites().premioSemanal.map((p, i) => `${MEDALLAS[i]} ${dinero(p)}`).join('  ·  ')
    return m.say(`${encabezado}\n\n${bloques.join('\n')}${global ? '' : `\n\n🎁 ${chica('Premio del lunes')} ▸ ${premios}`}`, { mentions: jids })
  }
}
