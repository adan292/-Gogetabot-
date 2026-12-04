import { recortar, chica, fuenteTitulo } from '../../src/ui.js'
import { plural } from './_catalogo.js'

export const botonRespuesta = (texto, id) => ({ name: 'quick_reply', params: { display_text: texto, id } })

export const botonUrl = (texto, url) => ({ name: 'cta_url', params: { display_text: texto, url, merchant_url: url } })

export const botonLista = (texto, secciones) => ({ name: 'single_select', params: { title: texto, sections: secciones } })

export const seccionesCategorias = (categorias, p) => [
  {
    title: fuenteTitulo('Categorías'),
    rows: categorias.slice(0, 10).map((c) => ({
      id: `${p}menu ${c.clave}`,
      title: `${c.emoji} ${c.titulo}`,
      description: `${chica(plural(c.comandos.length, 'comando'))} · ${c.resumen}`
    }))
  },
  {
    title: fuenteTitulo('Más'),
    rows: [
      { id: `${p}menu completo`, title: `📚 ${fuenteTitulo('Directorio')}`, description: chica('todas las categorías') }
    ]
  }
]

const POR_SECCION = 10

export const seccionesComandos = (cat, items, p) =>
  Array.from({ length: Math.ceil(items.length / POR_SECCION) }, (_, i) => {
    const trozo = items.slice(i * POR_SECCION, (i + 1) * POR_SECCION)
    return {
      title: items.length > POR_SECCION ? `${cat.titulo} ${i * POR_SECCION + 1}-${i * POR_SECCION + trozo.length}` : cat.titulo,
      rows: trozo.map((c) => ({
        id: `${p}menu ${c.names[0]}`,
        title: recortar(`${p}${c.names[0]}`, 24),
        description: recortar(chica(c.usage || c.description || 'sin descripción'), 72)
      }))
    }
  })

export const botonesCategoria = ({ cat, actual = 1, paginas = 1, p }) => {
  const inicio = botonRespuesta(`🏠 ${fuenteTitulo('Inicio')}`, `${p}menu`)
  if (cat.indice) return [inicio]
  if (paginas <= 1) return [botonRespuesta(`📋 ${fuenteTitulo('Elegir comando')}`, `${p}menu ${cat.clave} lista`), inicio]
  const navegacion = []
  if (actual > 1) navegacion.push(botonRespuesta(`‹ ${actual - 1}`, `${p}menu ${cat.clave} ${actual - 1}`))
  if (actual < paginas) navegacion.push(botonRespuesta(`${actual + 1} ›`, `${p}menu ${cat.clave} ${actual + 1}`))
  return [...navegacion, inicio]
}

export const botonesDirectorio = ({ p, canal }) => [
  ...(canal ? [botonUrl(`📢 ${fuenteTitulo('Canal')}`, canal)] : []),
  botonRespuesta(`🏠 ${fuenteTitulo('Inicio')}`, `${p}menu`)
]
