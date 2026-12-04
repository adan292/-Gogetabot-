import { bot, cfg } from '../../src/contexto.js'
import { normalizar } from '../../src/util.js'
import { chica, fuenteTitulo } from '../../src/ui.js'

export const CATEGORIAS = {
  utilidad: { emoji: '🧰', titulo: 'Utilidades', resumen: 'herramientas del día a día' },
  multimedia: { emoji: '🎞️', titulo: 'Multimedia', resumen: 'imágenes, audio, video y stickers' },
  descargas: { emoji: '📥', titulo: 'Descargas', resumen: 'videos, música y archivos por enlace' },
  diversion: { emoji: '🎲', titulo: 'Diversión', resumen: 'matar el tiempo con el bot' },
  reacciones: { emoji: '🎭', titulo: 'Reacciones', resumen: 'reacciones de personajes animes', indice: true, ayuda: (p) => `${chica('catálogo por modos:')} ${p}reacciones · ${chica('tu historial:')} ${p}afecto` },
  juegos: { emoji: '🎮', titulo: 'Juegos', resumen: 'partidas y desafíos' },
  economia: { emoji: '💰', titulo: 'Economía', resumen: 'monedas, premios y casino' },
  grupos: { emoji: '👥', titulo: 'Grupos', resumen: 'herramientas para tu grupo' },
  moderacion: { emoji: '🛡️', titulo: 'Moderación', resumen: 'orden y convivencia' },
  ajustes: { emoji: '⚙️', titulo: 'Ajustes', resumen: 'configuración del grupo' },
  owner: { emoji: '👑', titulo: 'Dueño', resumen: 'acciones del propietario' }
}

export const orden = Object.keys(CATEGORIAS)

export const cache = new Map()

export const POR_PAGINA = 15

export const plural = (n, singular, pluralForma = `${singular}s`) => `${n} ${n === 1 ? singular : pluralForma}`

export const paginar = (lista, pagina = 1, porPagina = POR_PAGINA) => {
  const paginas = Math.max(Math.ceil(lista.length / porPagina), 1)
  const valor = Number(pagina)
  const actual = Number.isInteger(valor) && valor > 0 ? Math.min(valor, paginas) : 1
  const desde = (actual - 1) * porPagina
  return { actual, paginas, items: lista.slice(desde, desde + porPagina) }
}

export const infoCat = (clave) => {
  const base = CATEGORIAS[clave] || { emoji: '📁', titulo: clave, resumen: 'más comandos' }
  return {
    clave,
    ...base,
    titulo: fuenteTitulo(base.titulo),
    resumen: chica(base.resumen)
  }
}

const porNombre = (a, b) => a.names[0].localeCompare(b.names[0], 'es')

export const categorias = (m) => {
  const dueno = bot.isOwner(m)
  const guardado = cache.get(dueno)
  if (guardado) return guardado
  const lista = bot.menu({ showHidden: dueno })
    .map((c) => ({ ...infoCat(c.category || 'otros'), comandos: [...c.commands].sort(porNombre) }))
    .sort((a, b) => (orden.indexOf(a.clave) + 1 || 99) - (orden.indexOf(b.clave) + 1 || 99))
  cache.set(dueno, lista)
  return lista
}

export const totalComandos = (m) => bot.list({ showHidden: bot.isOwner(m) }).length

export const buscarComando = (m, pedido) => {
  const prefijo = cfg.prefijos.find((x) => pedido.startsWith(x))
  const entrada = bot.names.get(normalizar(prefijo ? pedido.slice(prefijo.length) : pedido))
  return entrada && (!entrada.hidden || bot.isOwner(m)) ? entrada : undefined
}
