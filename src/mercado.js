// Zyrix Bot © Axelix09
import { crearStore } from './store.js'
import { rutaDatabase } from './rutas.js'

const TIPOS = [
  {
    clave: 'panico',
    icono: '💥',
    nombre: 'PÁNICO EN EL MERCADO',
    frase: 'Los nervios disparan las apuestas.',
    multiplicador: 2,
    duracion: 3600000,
    peso: 8
  },
  {
    clave: 'fiesta',
    icono: '🎉',
    nombre: 'FIESTA EN EL MERCADO',
    frase: 'Todos ganan, menos la banca.',
    multiplicador: 3,
    duracion: 1800000,
    peso: 2
  }
]

const mercado = crearStore(rutaDatabase('mercado.json'), { espera: 5000 })

export const eventoMercado = () => {
  const ev = mercado.datos.evento
  if (!ev) return null
  if (ev.hasta > Date.now()) return ev
  mercado.datos.ultimoFin = Math.max(mercado.datos.ultimoFin || 0, ev.hasta)
  delete mercado.datos.evento
  mercado.marcar()
  return null
}

export const multiplicadorApuestas = () => eventoMercado()?.multiplicador || 1

export const ultimoFinMercado = () => mercado.datos.ultimoFin || 0

export const elegirMercado = () => {
  const total = TIPOS.reduce((suma, tipo) => suma + tipo.peso, 0)
  let r = Math.random() * total
  for (const tipo of TIPOS) {
    r -= tipo.peso
    if (r <= 0) return tipo
  }
  return TIPOS[0]
}

export const iniciarMercado = () => {
  const tipo = elegirMercado()
  const ahora = Date.now()
  const evento = { ...tipo, desde: ahora, hasta: ahora + tipo.duracion }
  mercado.datos.evento = evento
  mercado.marcar()
  return evento
}
