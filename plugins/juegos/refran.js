// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const REFRANES = JSON.parse(readFileSync(new URL('../../data/refranes.json', import.meta.url), 'utf8'))

const SPEC = {
  id: 'refran',
  nombre: 'Refrán',
  icono: '📜',
  premio: 45,
  segundos: 25,
  items: REFRANES,
  enunciado: (r) => `> ${r.inicio} ______\n\n_Completá el refrán._`,
  respuestas: (r) => [r.fin, `${r.inicio} ${r.fin}`],
  mostrar: (r) => `${r.inicio} ${r.fin}`,
  pistas: (r) => [`🔤 ${r.fin.split(' ').length} ${r.fin.split(' ').length === 1 ? 'palabra' : 'palabras'}  ·  ${mascara(r.fin, 1)}`]
}

export default {
  nombres: ['refran', 'refranes', 'completa'],
  reaccion: '📜',
  descripcion: 'completá el refrán antes que los demás',
  uso: 'refran [rondas]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
