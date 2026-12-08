// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { jugar } from './_motor.js'

const PERSONAJES = JSON.parse(readFileSync(new URL('../../data/personajes.json', import.meta.url), 'utf8'))

const SPEC = {
  id: 'quiensoy',
  nombre: '¿Quién soy?',
  icono: '🕵️',
  premio: 80,
  segundos: 45,
  items: PERSONAJES,
  pistasPrevias: 1,
  enunciado: (p) => `_Categoría ▸ ${p.categoria}_\n\n💡 *Pista 1*  ▸  ${p.pistas[0]}\n\n_Cada pista nueva baja el premio._`,
  respuestas: (p) => [p.nombre, ...(p.aliases || [])],
  mostrar: (p) => p.nombre,
  pistas: (p) => p.pistas.slice(1)
}

export default {
  nombres: ['quiensoy', 'personaje'],
  reaccion: '🕵️',
  descripcion: 'adiviná el personaje con tres pistas (el premio baja con cada pista)',
  uso: 'quiensoy [rondas]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
