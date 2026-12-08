// Zyrix Bot © Axelix09
import config from './config.js'
import { rutaDatabase } from './rutas.js'
import { crearStore } from './store.js'
import { sumar } from './economia.js'

const almacen = crearStore(rutaDatabase('juegos.json'))
const d = almacen.datos
d.grupos ??= {}
d.global ??= {}
d.diario ??= { dia: '', ganado: {} }
d.historial ??= {}
d.temporada ??= { mes: '', puntos: {} }
d.temporada.puntos ??= {}
d.records ??= {}

export const limites = () => ({
  topeDiario: 500,
  premioSemanal: [300, 150, 75],
  premioMensual: [600, 300, 150],
  puntosMinimos: 3,
  rondasMax: 10,
  ...config.juegos
})

export const reloj = { ahora: () => new Date() }

const diaDe = (fecha) => {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: config.zonaHoraria, year: 'numeric', month: '2-digit', day: '2-digit' }).format(fecha)
  } catch {
    return fecha.toISOString().slice(0, 10)
  }
}

export const diaLocal = () => diaDe(reloj.ahora())

const DIA_MS = 86400000

const lunesDe = (dia) => {
  const [a, m, n] = dia.split('-').map(Number)
  const t = Date.UTC(a, m - 1, n)
  const dow = (new Date(t).getUTCDay() + 6) % 7
  return { lunes: new Date(t - dow * DIA_MS).toISOString().slice(0, 10), dow }
}

export const semanaLocal = () => lunesDe(diaLocal()).lunes

export const diasParaCerrar = () => 7 - lunesDe(diaLocal()).dow

export const mesLocal = () => {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: config.zonaHoraria, year: 'numeric', month: '2-digit' }).format(reloj.ahora())
  } catch {
    return reloj.ahora().toISOString().slice(0, 7)
  }
}

export const diasParaCerrarMes = () => {
  const [a, m] = mesLocal().split('-').map(Number)
  const dia = Number(diaLocal().split('-')[2])
  return new Date(a, m, 0).getDate() - dia
}

const grupoDe = (chat) => {
  const g = (d.grupos[chat] ??= { semana: semanaLocal(), puntos: {} })
  g.puntos ??= {}
  return g
}

export const cerrarSemana = (chat) => {
  if (!String(chat).endsWith('@g.us')) return null
  const g = grupoDe(chat)
  const actual = semanaLocal()
  if (g.semana === actual) return null
  const anterior = g.semana
  const lim = limites()
  const podio = Object.entries(g.puntos)
    .sort((a, b) => b[1].puntos - a[1].puntos || b[1].aciertos - a[1].aciertos)
    .slice(0, lim.premioSemanal.length)
    .filter(([, p]) => p.puntos >= lim.puntosMinimos)
  g.semana = actual
  g.puntos = {}
  almacen.marcar()
  if (!podio.length) return null
  return {
    semana: anterior,
    filas: podio.map(([id, p], i) => {
      const premio = lim.premioSemanal[i] || 0
      if (premio) sumar(id, premio)
      return { id, puntos: p.puntos, premio }
    })
  }
}

const cerrarTemporada = () => {
  const actual = mesLocal()
  if (d.temporada.mes === actual) return null
  const anterior = d.temporada.mes
  const lim = limites()
  const podio = Object.entries(d.temporada.puntos)
    .sort((a, b) => b[1].puntos - a[1].puntos || b[1].aciertos - a[1].aciertos)
    .slice(0, lim.premioMensual.length)
  d.temporada = { mes: actual, puntos: {} }
  almacen.marcar()
  if (!anterior) return null
  const filas = podio
    .map(([id, p], i) => {
      const premio = lim.premioMensual[i] || 0
      if (premio && p.puntos >= lim.puntosMinimos) {
        sumar(id, premio)
        return { id, puntos: p.puntos, premio }
      }
      return null
    })
    .filter(Boolean)
  return filas.length ? { mes: anterior, filas } : null
}

export const tablaTemporada = (n = 10) =>
  Object.entries(d.temporada.puntos)
    .sort((a, b) => b[1].puntos - a[1].puntos || b[1].aciertos - a[1].aciertos)
    .slice(0, n)

export const mesDe = () => d.temporada.mes || mesLocal()

export const recordDe = (chat) => d.records[chat] || null

export const fijarRecord = (chat, valor, id) => {
  const previo = d.records[chat]
  if (previo && previo.valor >= valor) return false
  d.records[chat] = { valor, id, fecha: diaLocal() }
  almacen.marcar()
  return true
}

export const premiar = (chat, id, juego, premio, { puntos = 1, victoria = false, mult = 1 } = {}) => {
  const cierre = cerrarSemana(chat)
  const cierreMes = cerrarTemporada()
  const dia = diaLocal()
  if (d.diario.dia !== dia) d.diario = { dia, ganado: {} }
  const hoy = (d.diario.ganado[id] ??= {})
  const querido = Math.max(0, Math.floor(premio))
  const libre = Math.max(0, limites().topeDiario - (hoy[juego] || 0))
  const pagado = Math.min(querido, libre)
  if (pagado > 0) {
    sumar(id, pagado)
    hoy[juego] = (hoy[juego] || 0) + pagado
  }
  const total = (d.global[id] ??= { aciertos: 0, victorias: 0 })
  if (victoria) total.victorias++
  else total.aciertos++
  if (puntos > 0 || victoria) {
    const t = (d.temporada.puntos[id] ??= { puntos: 0, aciertos: 0, victorias: 0 })
    t.puntos += Math.round(puntos * mult)
    if (victoria) t.victorias++
    else t.aciertos++
  }
  if (String(chat).endsWith('@g.us')) {
    const p = (grupoDe(chat).puntos[id] ??= { puntos: 0, aciertos: 0, victorias: 0 })
    p.puntos += puntos
    if (victoria) p.victorias++
    else p.aciertos++
  }
  almacen.marcar()
  return { pagado, querido, topeado: pagado < querido, libre: libre - pagado, cierre, cierreMes }
}

export const tablaSemana = (chat, n = 10) => {
  const g = d.grupos[chat]
  if (!g) return []
  return Object.entries(g.puntos)
    .sort((a, b) => b[1].puntos - a[1].puntos || b[1].aciertos - a[1].aciertos)
    .slice(0, n)
}

export const tablaGlobal = (n = 10) =>
  Object.entries(d.global)
    .map(([id, t]) => [id, { ...t, total: t.aciertos + t.victorias * 3 }])
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, n)

export const semanaDe = (chat) => d.grupos[chat]?.semana || semanaLocal()

export const recordar = (clave, memoria) => {
  const lista = (d.historial[clave] ??= [])
  return {
    vistos: lista,
    anotar: (id) => {
      lista.push(id)
      while (lista.length > memoria) lista.shift()
      almacen.marcar()
    }
  }
}
