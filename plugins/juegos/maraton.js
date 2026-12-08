// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { azar } from '../../src/util.js'
import { negrita, chica } from '../../src/ui.js'
import { jugar } from './_motor.js'
import { elegir, mascara } from './_juegos.js'

const PAISES = JSON.parse(readFileSync(new URL('../../data/banderas.json', import.meta.url), 'utf8'))
const CAPITALES = JSON.parse(readFileSync(new URL('../../data/capitales.json', import.meta.url), 'utf8'))
const TRIVIA = JSON.parse(readFileSync(new URL('../../data/trivia.json', import.meta.url), 'utf8'))
const PERSONAJES = JSON.parse(readFileSync(new URL('../../data/personajes.json', import.meta.url), 'utf8'))
const REFRANES = JSON.parse(readFileSync(new URL('../../data/refranes.json', import.meta.url), 'utf8'))
const EMOJIS = JSON.parse(readFileSync(new URL('../../data/emoji.json', import.meta.url), 'utf8'))

const crear = (arg, chat) => {
  const tipo = azar(['bandera', 'capital', 'trivia', 'personaje', 'refran', 'emoji'])
  if (tipo === 'bandera') return { tipo, item: elegir(`maraton:bandera:${chat}`, PAISES) }
  if (tipo === 'capital') return { tipo, item: elegir(`maraton:capital:${chat}`, CAPITALES) }
  if (tipo === 'trivia') return { tipo, item: elegir(`maraton:trivia:${chat}`, TRIVIA) }
  if (tipo === 'personaje') return { tipo, item: elegir(`maraton:personaje:${chat}`, PERSONAJES) }
  if (tipo === 'refran') return { tipo, item: elegir(`maraton:refran:${chat}`, REFRANES) }
  return { tipo, item: elegir(`maraton:emoji:${chat}`, EMOJIS) }
}

const enunciado = (q) => {
  const { tipo, item } = q
  if (tipo === 'bandera') return `      ${item.emoji}\n\n_${chica('¿De qué país es esta bandera?')}_`
  if (tipo === 'capital') return `${negrita(item.pais)}\n\n_${chica('¿Cuál es su capital?')}_`
  if (tipo === 'trivia') return `${negrita(item.p)}\n\n${item.o.map((o) => `▸ ${o}`).join('\n')}`
  if (tipo === 'personaje') return `🎭 _${chica(item.pistas[0])}_`
  if (tipo === 'refran') return `_${chica('Completá el refrán')}_\n\n${negrita(item.inicio)} ...`
  return `${item.emojis}\n\n_${chica(item.categoria)}_`
}

const respuestas = (q) => {
  const { tipo, item } = q
  if (tipo === 'bandera') return [item.name, ...(item.aliases || [])]
  if (tipo === 'capital') return [item.capital, ...(item.aliases || [])]
  if (tipo === 'trivia') return [item.o[item.c]]
  if (tipo === 'personaje') return [item.nombre, ...(item.aliases || [])]
  if (tipo === 'refran') return [item.fin]
  return [item.respuesta, ...(item.aliases || [])]
}

const opciones = (q) => (q.tipo === 'trivia' ? q.item.o.filter((_, j) => j !== q.item.c) : null)

const pistas = (q) => {
  const { tipo, item } = q
  if (tipo === 'bandera') return [`🌍 Queda en ${item.region || item.continente}`, `🔤 ${mascara(item.name, 2)}`]
  if (tipo === 'capital') return [`🗺 El país es ${item.pais}`, `🔤 ${mascara(item.capital, 2)}`]
  if (tipo === 'trivia') return [`🗂 Categoría: ${item.cat}`]
  if (tipo === 'personaje') return [item.pistas[1], item.pistas[2]].filter(Boolean)
  if (tipo === 'refran') return [`🔤 ${mascara(item.fin, 2)}`]
  return [`🔤 ${item.respuesta.length} letras`]
}

const mostrar = (q) => {
  const { tipo, item } = q
  if (tipo === 'bandera') return `${item.emoji} ${item.name}`
  if (tipo === 'capital') return `${item.capital} (${item.pais})`
  if (tipo === 'trivia') return item.o[item.c]
  if (tipo === 'personaje') return item.nombre
  if (tipo === 'refran') return `${item.inicio} ${item.fin}`
  return `${item.emojis} ${item.respuesta}`
}


const SPEC = {
  id: 'maraton',
  nombre: 'Maratón',
  icono: '🏃',
  premio: 55,
  segundos: 25,
  crear,
  enunciado,
  respuestas,
  opciones,
  pistas,
  mostrar
}

export default {
  nombres: ['maraton', 'maratón'],
  reaccion: '🏁',
  descripcion: 'maratón mixta: banderas, capitales, trivia, personajes, refranes y emojis mezclados',
  uso: 'maraton [rondas]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: (m) => jugar(m, SPEC)
}
