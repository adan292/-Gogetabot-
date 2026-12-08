// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const PAISES = JSON.parse(readFileSync(new URL('../../data/banderas.json', import.meta.url), 'utf8'))

const SPEC = {
  id: 'bandera',
  nombre: 'Bandera',
  icono: '🏳️',
  premio: 50,
  segundos: 25,
  items: PAISES,
  enunciado: (p) => `      ${p.emoji}\n\n_¿De qué país es esta bandera?_`,
  respuestas: (p) => [p.name, ...(p.aliases || [])],
  mostrar: (p) => p.name,
  pistas: (p) => [`🌍 Queda en ${p.region || p.continente}`, `🔤 ${mascara(p.name, 2)}`]
}

export default {
  nombres: ['bandera', 'banderas'],
  reaccion: '🚩',
  descripcion: 'adiviná el país por la bandera (con pistas, rondas y dificultad)',
  uso: 'bandera [rondas] [facil|medio|dificil]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
