// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { mezclar } from '../../src/util.js'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const PALABRAS = JSON.parse(readFileSync(new URL('../../data/palabras.json', import.meta.url), 'utf8'))

const revolver = (palabra) => {
  let r = palabra
  for (let i = 0; i < 20 && r === palabra && new Set(palabra).size > 1; i++) r = mezclar([...palabra]).join('')
  return r
}

const SPEC = {
  id: 'ordena',
  nombre: 'Ordená',
  icono: '🔀',
  premio: 45,
  segundos: 30,
  items: PALABRAS,
  enunciado: (a) => `      ${[...revolver(a.palabra)].join(' ').toUpperCase()}\n\n_Categoría ▸ ${a.categoria}_\n_Ordená las letras para formar la palabra._`,
  respuestas: (a) => [a.palabra],
  mostrar: (a) => a.palabra.toUpperCase(),
  pistas: (a) => [`🔤 ${mascara(a.palabra, 1)}`, `🔤 ${mascara(a.palabra, 2)}`]
}

export default {
  nombres: ['ordena', 'anagrama'],
  reaccion: '🔡',
  descripcion: 'ordená las letras revueltas y formá la palabra',
  uso: 'ordena [rondas] [facil|medio|dificil]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
