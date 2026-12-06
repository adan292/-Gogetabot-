// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { bot, sock } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

export const PLUGINS = { ...OWNER, soloPrivado: true }
export const CARPETA_PLUGINS = path.resolve('./plugins')
export const MAX_CODIGO = 256 * 1024

const nombreValido = (t) => /^[a-z0-9][a-z0-9_-]{0,40}$/.test(t)

const dentroDePlugins = (ruta) => {
  const abs = path.resolve(ruta)
  return abs === CARPETA_PLUGINS || abs.startsWith(CARPETA_PLUGINS + path.sep) ? abs : null
}

export const destinoDe = (texto) => {
  const limpio = String(texto || '').trim().toLowerCase().replace(/\.m?js$/, '')
  if (!limpio || limpio.includes('..')) return null
  const partes = limpio.split('/').filter(Boolean)
  if (partes.length > 2) return null
  const [archivo, categoria] = partes.length === 2 ? [partes[1], partes[0]] : [partes[0], null]
  if (!nombreValido(archivo) || (categoria && !nombreValido(categoria))) return null
  return { categoria, archivo, relativo: categoria ? `${categoria}/${archivo}.js` : `${archivo}.js` }
}

export const categoriaValida = (texto) => {
  const c = String(texto || '').trim().toLowerCase()
  return nombreValido(c) ? c : null
}

export const rutaDeRelativo = (relativo) => dentroDePlugins(path.join(CARPETA_PLUGINS, relativo))

export const categorias = async () => {
  const entradas = await fs.promises.readdir(CARPETA_PLUGINS, { withFileTypes: true }).catch(() => [])
  return entradas.filter((e) => e.isDirectory() && !e.name.startsWith('.')).map((e) => e.name).sort()
}

export const archivosDe = async (categoria) => {
  const ruta = rutaDeRelativo(categoria)
  if (!ruta) return []
  const entradas = await fs.promises.readdir(ruta, { withFileTypes: true }).catch(() => [])
  return entradas.filter((e) => e.isFile() && e.name.endsWith('.js')).map((e) => e.name).sort()
}

export const rutaExistente = (texto) => {
  const d = destinoDe(texto)
  if (!d) return null
  if (d.categoria) {
    const ruta = rutaDeRelativo(d.relativo)
    return ruta && fs.existsSync(ruta) ? ruta : null
  }
  const sincarpeta = rutaDeRelativo(`${d.archivo}.js`)
  if (sincarpeta && fs.existsSync(sincarpeta)) return sincarpeta
  let carpetas = []
  try {
    carpetas = fs.readdirSync(CARPETA_PLUGINS, { withFileTypes: true })
  } catch {}
  for (const categoria of carpetas) {
    if (!categoria.isDirectory()) continue
    const ruta = rutaDeRelativo(path.join(categoria.name, `${d.archivo}.js`))
    if (ruta && fs.existsSync(ruta)) return ruta
  }
  return null
}

export const rutaDeComando = (texto) => {
  const clave = String(texto || '').trim().toLowerCase().replace(/^[%/!]/, '')
  if (!clave) return null
  const entrada = bot.names.get(clave) || bot.commands.get(clave)
  const ruta = entrada?.source
  return ruta && dentroDePlugins(ruta) && fs.existsSync(ruta) ? ruta : null
}

export const resolverPlugin = (texto) => rutaDeComando(texto) || rutaExistente(texto)

export const cargar = (ruta) => bot.loadPlugin(ruta)
export const descargar = (ruta) => bot.unloadPlugin(ruta)

export const esPluginCargable = (nombre) => !path.basename(nombre).startsWith('_')

export const enviarJs = async (m, contenido, nombre) => {
  const buffer = Buffer.isBuffer(contenido) ? contenido : await fs.promises.readFile(contenido)
  return sock.sendDocument(m.chat, buffer, {
    fileName: nombre,
    mimetype: 'text/javascript',
    quoted: m.event
  })
}

export const empaquetar = async (rutas) => {
  const partes = []
  for (const ruta of rutas) {
    const relativo = path.relative(CARPETA_PLUGINS, ruta).split(path.sep).join('/')
    const codigo = await fs.promises.readFile(ruta, 'utf8')
    partes.push(`// ═══ plugins/${relativo} ═══\n${codigo}`)
  }
  return Buffer.from(partes.join('\n\n'))
}

export const listaRutas = async (filtro) => {
  if (filtro && filtro !== 'todo') {
    const categoria = categoriaValida(filtro)
    if (!categoria || !fs.existsSync(rutaDeRelativo(categoria))) return null
    return (await archivosDe(categoria))
      .filter(esPluginCargable)
      .map((f) => rutaDeRelativo(path.join(categoria, f)))
  }
  const rutas = []
  for (const categoria of await categorias()) {
    for (const archivo of await archivosDe(categoria)) {
      if (!esPluginCargable(archivo)) continue
      const ruta = rutaDeRelativo(path.join(categoria, archivo))
      if (ruta) rutas.push(ruta)
    }
  }
  return rutas
}

export const detalle = async (ruta) => {
  const info = await fs.promises.stat(ruta).catch(() => null)
  const relativo = path.relative(CARPETA_PLUGINS, ruta).split(path.sep).join('/')
  const codigo = info ? await fs.promises.readFile(ruta, 'utf8').catch(() => '') : ''
  return { relativo, kb: info ? (info.size / 1024).toFixed(1) : '?', lineas: codigo ? codigo.split('\n').length : 0 }
}
