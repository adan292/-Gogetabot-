// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { negrita } from '../../src/ui.js'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const CAPITALES = JSON.parse(readFileSync(new URL('../../data/capitales.json', import.meta.url), 'utf8'))

const SPEC = {
  id: 'capital',
  nombre: 'Capital',
  icono: '🏛️',
  premio: 50,
  segundos: 25,
  items: CAPITALES,
  enunciado: (c) => `🌎 País ▸ ${negrita(c.pais)}\n_¿Cuál es su capital?_`,
  respuestas: (c) => [c.capital, ...(c.aliases || [])],
  mostrar: (c) => c.capital,
  pistas: (c) => [`🔤 ${mascara(c.capital, 1)}`, `🔤 ${mascara(c.capital, 2)}`]
}

export default {
  nombres: ['capital', 'capitales'],
  reaccion: '🌍',
  descripcion: 'adiviná la capital del país (con pistas, rondas y dificultad)',
  uso: 'capital [rondas] [facil|medio|dificil]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
