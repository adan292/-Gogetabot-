// Zyrix Bot © Axelix09
import { jugar } from '../juegos/_motor.js'
import { mascara } from '../juegos/_juegos.js'
import { datos } from './_extras.js'

const SPEC = {
  id: 'adivinanza',
  nombre: 'Adivinanza',
  icono: '🤔',
  premio: 40,
  segundos: 30,
  memoria: 25,
  items: datos.adivinanzas,
  enunciado: (q) => `${q.p}\n\n_El primero en acertar gana._`,
  respuestas: (q) => q.r,
  mostrar: (q) => q.r[0],
  pistas: (q) => [`🔤 ${mascara(q.r[0], 1)}`]
}

export default {
  nombres: ['adivinanza'],
  reaccion: '🤔',
  descripcion: 'adivinanza: gana el más rápido (con pista y rondas)',
  uso: 'adivinanza [rondas]',
  categoria: 'diversion',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
