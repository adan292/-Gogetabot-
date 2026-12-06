// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { azar, identidad, normalizar, mismo } from '../../src/util.js'
import { premiar } from '../../src/juegos.js'
import { dinero } from '../../src/economia.js'
import { negrita, chica } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { jugar, analizar, tomar, soltar, anunciarCierre } from './_motor.js'
import { cabecera, notaTope } from './_juegos.js'

const DATOS = JSON.parse(readFileSync(new URL('../../data/paises-datos.json', import.meta.url), 'utf8'))
const PAISES = JSON.parse(readFileSync(new URL('../../data/banderas.json', import.meta.url), 'utf8')).filter((p) => DATOS[p.code])

const METRICAS = {
  poblacion: {
    pregunta: '¿Cuál tiene más habitantes?',
    valor: (code) => DATOS[code].poblacion,
    formato: (v) => (v >= 1 ? `${v.toLocaleString('es-AR', { maximumFractionDigits: 1 })} millones` : `${Math.round(v * 1000).toLocaleString('es-AR')} mil`),
    tope: 12
  },
  superficie: {
    pregunta: '¿Cuál es más grande (superficie)?',
    valor: (code) => DATOS[code].superficie,
    formato: (v) => `${Math.round(v * 1000).toLocaleString('es-AR')} km²`,
    tope: 12
  },
  densidad: {
    pregunta: '¿Cuál está más densamente poblado?',
    valor: (code) => DATOS[code].poblacion / DATOS[code].superficie,
    formato: (v) => `${Math.round(v).toLocaleString('es-AR')} hab/km²`,
    tope: 50
  }
}

const crear = (arg) => {
  const clave = arg.resto.some((t) => t.startsWith('sup') || t.startsWith('gran'))
    ? 'superficie'
    : arg.resto.some((t) => t.startsWith('den') || t.startsWith('hab/km'))
      ? 'densidad'
      : arg.resto.some((t) => t.startsWith('pob') || t.startsWith('hab'))
        ? 'poblacion'
        : azar(Object.keys(METRICAS))
  let a
  let b
  const tope = METRICAS[clave].tope
  for (let i = 0; i < 80; i++) {
    a = azar(PAISES)
    b = azar(PAISES)
    if (a === b) continue
    const x = METRICAS[clave].valor(a.code)
    const y = METRICAS[clave].valor(b.code)
    const razon = Math.max(x, y) / Math.min(x, y)
    if (razon >= 1.5 && razon <= tope) break
  }
  const va = METRICAS[clave].valor(a.code)
  const vb = METRICAS[clave].valor(b.code)
  return { a, b, clave, va, vb, gana: va > vb ? a : b }
}

const SPEC = {
  id: 'mayor',
  nombre: 'Mayor o menor',
  icono: '⚖️',
  premio: 35,
  segundos: 15,
  casi: false,
  crear,
  enunciado: (q) => `1️⃣ ${q.a.emoji} ${negrita(q.a.name)}\n2️⃣ ${q.b.emoji} ${negrita(q.b.name)}\n\n_${chica(METRICAS[q.clave].pregunta)}_\n_${chica('Escribí 1 o 2 (o el nombre). Un solo intento por persona.')}_`,
  respuestas: (q) => [q.gana.name, ...(q.gana.aliases || []), q.gana === q.a ? '1' : '2'],
  opciones: (q) => [q.a.name, ...(q.a.aliases || []), q.b.name, ...(q.b.aliases || []), '1', '2'],
  mostrar: (q) => `${q.gana.name} (≈ ${METRICAS[q.clave].formato(Math.max(q.va, q.vb))} contra ≈ ${METRICAS[q.clave].formato(Math.min(q.va, q.vb))})`
}

const RONDAS_SOLO = 10

const STRIKES = 3

const PREMIO_RONDA = 30

const modoStrikes = async (m) => {
  const arg = analizar(m.args)
  if (!tomar(m, 'Mayor o menor')) return
  const id = identidad(sock, m.sender)
  let strikes = 0
  let ronda = 0
  let ganado = 0
  try {
    while (ronda < RONDAS_SOLO && strikes < STRIKES) {
      ronda++
      const q = crear(arg)
      await m.say(`${cabecera('⚖️', 'Modo strikes', `ronda ${ronda}`, `❌ ${strikes}/${STRIKES}`, `+${PREMIO_RONDA + ronda * 5} por acierto`)}\n${SPEC.enunciado(q)}\n${chica('Jugás solo vos, respondé con 1 o 2 (15 s).')}`)
      const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && !bot.parse(x.text) && /^(1|2)$/.test((x.text || '').trim()), 15000)
      if (!r) {
        strikes++
        await m.say(`⌛ ${chica('Sin respuesta, strike.')} ${negrita(`❌ ${strikes}/${STRIKES}`)}`)
        continue
      }
      const correcto = r.text.trim() === (q.gana === q.a ? '1' : '2')
      if (correcto) {
        const res = premiar(m.chat, id, 'mayor-solo', PREMIO_RONDA + ronda * 5)
        ganado += res.pagado
        await m.say(`✅ ${chica('Correcto!')} ${negrita(SPEC.mostrar(q))}\n> ${chica('Acumulado')} ▸ ▲ ${dinero(ganado)}${notaTope(res, 'Mayor o menor') ? `\n${notaTope(res, 'Mayor o menor')}` : ''}`)
        await anunciarCierre(m.chat, res)
      } else {
        strikes++
        await m.say(`❌ ${chica('Era la')} ${negrita(q.gana === q.a ? '1️⃣' : '2️⃣')} ${chica(`· ${SPEC.mostrar(q)}`)}\n${negrita(`❌ ${strikes}/${STRIKES}`)}`)
      }
    }
    if (ganado) {
      await m.say(`🏁 ${negrita('Modo strikes terminado')}\n> ${chica('Te llevás')} ▸ ▲ ${dinero(ganado)}\n> ${chica(`${ronda} rondas · ${strikes} strikes`)}`)
    } else {
      await m.say(`💀 ${chica('Tres strikes y fuera. La próxima será.')}`)
    }
  } finally {
    soltar(m)
  }
}

export default {
  nombres: ['mayor', 'mayormenor'],
  descripcion: 'mayor o menor: habitantes, superficie o densidad (con modo strikes en solitario)',
  uso: 'mayor [rondas] [poblacion|superficie|densidad] · mayor solo',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => {
    if ((m.args || []).some((a) => /^(solo|vidas|strikes)$/i.test(normalizar(a).trim()))) return modoStrikes(m)
    return jugar(m, SPEC)
  }
}
