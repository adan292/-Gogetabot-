// Zyrix Bot © Axelix09
import { recortar, chica, fuenteTitulo } from '../../src/ui.js'
import { plural } from './_catalogo.js'

export const botonRespuesta = (texto, id) => ({ name: 'quick_reply', params: { display_text: texto, id } })

export const botonUrl = (texto, url) => ({ name: 'cta_url', params: { display_text: texto, url, merchant_url: url } })

export const botonLista = (texto, secciones) => ({ name: 'single_select', params: { title: texto, sections: secciones } })

export const filaCategoria = (c, p) => ({
  id: `${p}menu ${c.clave}`,
  title: `${c.emoji} ${c.titulo}`,
  description: `${chica(plural(c.comandos.length, 'comando'))} · ${c.resumen}`
})

export const seccionesCategorias = (categorias, p) => [
  {
    title: fuenteTitulo('Categorías'),
    rows: categorias.slice(0, 10).map((c) => filaCategoria(c, p))
  },
  {
    title: fuenteTitulo('Más'),
    rows: [
      ...categorias.slice(10).map((c) => filaCategoria(c, p)),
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

export const botonesCategoria = ({ p }) => [
  botonRespuesta(`🏠 ${fuenteTitulo('Inicio')}`, `${p}menu`)
]

export const botonesDirectorio = ({ p, canal }) => [
  ...(canal ? [botonUrl(`📢 ${fuenteTitulo('Canal')}`, canal)] : []),
  botonRespuesta(`🏠 ${fuenteTitulo('Inicio')}`, `${p}menu`)
]
