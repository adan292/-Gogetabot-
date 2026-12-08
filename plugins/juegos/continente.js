// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { mezclar } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { jugar } from './_motor.js'
import { mascara } from './_juegos.js'

const PAISES = JSON.parse(readFileSync(new URL('../../data/banderas.json', import.meta.url), 'utf8'))

const CONTINENTES = ['América', 'Europa', 'Asia', 'África', 'Oceanía']

const SINONIMOS = {
  'América': ['america', 'las americas', 'americas'],
  'Norteamérica': ['norteamerica', 'america del norte', 'norte america', 'america norte'],
  'Centroamérica': ['centroamerica', 'america central', 'centro america'],
  'Caribe': ['caribe', 'el caribe', 'america central', 'centroamerica', 'antillas'],
  'Sudamérica': ['sudamerica', 'america del sur', 'sur america', 'suramerica', 'america sur'],
  'Europa': ['europa'],
  'Asia': ['asia'],
  'África': ['africa'],
  'Oceanía': ['oceania']
}

const SPEC = {
  id: 'continente',
  nombre: 'Continente',
  icono: '🌍',
  premio: 40,
  segundos: 20,
  items: PAISES,
  casi: false,
  enunciado: (p) => `      ${p.emoji}  ${negrita(p.name)}\n\n_¿En qué continente queda?_\n_América · Europa · Asia · África · Oceanía_`,
  respuestas: (p) => [...p.continentes, p.region].filter(Boolean).flatMap((c) => [c, ...(SINONIMOS[c] || [])]),
  mostrar: (p) => p.continente,
  pistas: (p) => {
    const descarte = mezclar(CONTINENTES.filter((c) => !p.continentes.includes(c))).slice(0, 2)
    return [`❎ No es ${descarte.join(' ni ')}`, `🔤 ${mascara(p.continente, 2)}`]
  }
}

export default {
  nombres: ['continente', 'continentes'],
  reaccion: '🌍',
  descripcion: 'mirá la bandera y adiviná en qué continente queda el país',
  uso: 'continente [rondas] [facil|medio|dificil]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
