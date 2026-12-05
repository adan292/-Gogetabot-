// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { azar } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { jugar } from './_motor.js'

const DATOS = JSON.parse(readFileSync(new URL('../../data/paises-datos.json', import.meta.url), 'utf8'))
const PAISES = JSON.parse(readFileSync(new URL('../../data/banderas.json', import.meta.url), 'utf8')).filter((p) => DATOS[p.code])

const METRICAS = {
  poblacion: {
    pregunta: '¿Cuál tiene más habitantes?',
    formato: (v) => (v >= 1 ? `${v.toLocaleString('es-AR', { maximumFractionDigits: 1 })} millones` : `${Math.round(v * 1000).toLocaleString('es-AR')} mil`)
  },
  superficie: {
    pregunta: '¿Cuál es más grande (superficie)?',
    formato: (v) => `${Math.round(v * 1000).toLocaleString('es-AR')} km²`
  }
}

const SPEC = {
  id: 'mayor',
  nombre: 'Mayor o menor',
  icono: '⚖️',
  premio: 35,
  segundos: 15,
  casi: false,
  crear: (arg) => {
    const clave = arg.resto.some((t) => t.startsWith('sup') || t.startsWith('gran')) ? 'superficie' : arg.resto.some((t) => t.startsWith('pob') || t.startsWith('hab')) ? 'poblacion' : azar(Object.keys(METRICAS))
    let a
    let b
    for (let i = 0; i < 80; i++) {
      a = azar(PAISES)
      b = azar(PAISES)
      if (a === b) continue
      const x = DATOS[a.code][clave]
      const y = DATOS[b.code][clave]
      const razon = Math.max(x, y) / Math.min(x, y)
      if (razon >= 1.5 && razon <= 12) break
    }
    const va = DATOS[a.code][clave]
    const vb = DATOS[b.code][clave]
    return { a, b, clave, va, vb, gana: va > vb ? a : b }
  },
  enunciado: (q) => `1️⃣ ${q.a.emoji} ${negrita(q.a.name)}\n2️⃣ ${q.b.emoji} ${negrita(q.b.name)}\n\n_${METRICAS[q.clave].pregunta}_\n_Escribí 1 o 2 (o el nombre). Un solo intento por persona._`,
  respuestas: (q) => [q.gana.name, ...(q.gana.aliases || []), q.gana === q.a ? '1' : '2'],
  opciones: (q) => [q.a.name, ...(q.a.aliases || []), q.b.name, ...(q.b.aliases || []), '1', '2'],
  mostrar: (q) => `${q.gana.name} (≈ ${METRICAS[q.clave].formato(Math.max(q.va, q.vb))} contra ≈ ${METRICAS[q.clave].formato(Math.min(q.va, q.vb))})`
}

export default {
  nombres: ['mayor', 'mayormenor'],
  descripcion: 'mayor o menor: ¿qué país tiene más habitantes o es más grande?',
  uso: 'mayor [rondas] [poblacion|superficie]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
