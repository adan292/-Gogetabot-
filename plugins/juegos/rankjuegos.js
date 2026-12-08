// Zyrix Bot © Axelix09
import { arroba, chica, negrita, fuenteTitulo } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { limites, tablaSemana, tablaGlobal, tablaTemporada, semanaDe, mesDe, diasParaCerrar, diasParaCerrarMes } from '../../src/juegos.js'
import { normalizar } from '../../src/util.js'
import { pista } from './_juegos.js'

const MEDALLAS = ['🥇', '🥈', '🥉']

const tabla = (filas) => {
  const jids = filas.map((f) => `${f.id}@s.whatsapp.net`)
  const lider = filas[0].valor || 1
  const bloques = filas.map((f, i) => `${MEDALLAS[i] || `${i + 1}.`} ${arroba(jids[i])}\n> ${pista(f.valor, lider)}  ${chica(f.detalle)}`)
  return { jids, texto: bloques.join('\n') }
}

const semanal = (m) => {
  const filas = tablaSemana(m.chat, 10).map(([id, p]) => ({ id, valor: p.puntos, detalle: `${p.puntos} pts · ${p.aciertos} aciertos · ${p.victorias} victorias` }))
  if (!filas.length) return m.say('Esta semana todavía no hay puntos. ¡Jueguen algo! 🎲')
  const { jids, texto } = tabla(filas)
  const premios = limites().premioSemanal.map((p, i) => `${MEDALLAS[i]} ${dinero(p)}`).join('  ·  ')
  return m.say(`🏆 ${negrita(fuenteTitulo('Ranking semanal de juegos'))}\n${chica(`semana del ${semanaDe(m.chat)}  ·  cierra en ${diasParaCerrar()} ${diasParaCerrar() === 1 ? 'día' : 'días'}`)}\n\n${texto}\n\n🎁 ${chica('Premio del lunes')} ▸ ${premios}`, { mentions: jids })
}

const global = () => {
  const filas = tablaGlobal(10).map(([id, t]) => ({ id, valor: t.total, detalle: `${t.aciertos} aciertos · ${t.victorias} victorias` }))
  if (!filas.length) return 'Todavía nadie jugó 🎲'
  const { texto } = tabla(filas)
  return `🏆 ${negrita(fuenteTitulo('Ranking global de juegos'))}\n${chica('aciertos + 3 por victoria')}\n\n${texto}`
}

const temporada = () => {
  const filas = tablaTemporada(10).map(([id, p]) => ({ id, valor: p.puntos, detalle: `${p.puntos} pts · ${p.aciertos} aciertos · ${p.victorias} victorias` }))
  if (!filas.length) return 'La temporada recién arranca. Juega con dificultad para sumar más puntos 🎯'
  const { texto } = tabla(filas)
  const premios = limites().premioMensual.map((p, i) => `${MEDALLAS[i]} ${dinero(p)}`).join('  ·  ')
  const dias = diasParaCerrarMes()
  return `🏆 ${negrita(fuenteTitulo('Temporada mensual de juegos'))}\n${chica(`mes ${mesDe()}  ·  cierra en ${dias} ${dias === 1 ? 'día' : 'días'}`)}\n${chica('fácil suma 1 punto · medio 2 · difícil 3')}\n\n${texto}\n\n🎁 ${chica('Premio al cerrar el mes')} ▸ ${premios}`
}

export default {
  nombres: ['rankjuegos', 'topjuegos', 'rankingjuegos'],
  reaccion: '🏆',
  descripcion: 'ranking de juegos: semanal del grupo, global o temporada mensual',
  uso: 'rankjuegos [global|temporada]',
  categoria: 'juegos',
  espera: 5,
  ejecutar: (m) => {
    const esGrupo = String(m.chat).endsWith('@g.us')
    const modo = normalizar(m.args[0]).trim()
    if (modo === 'temporada' || modo === 'mes' || modo === 'mensual') return m.say(temporada())
    if (!esGrupo || modo === 'global') return m.say(global())
    return semanal(m)
  }
}
