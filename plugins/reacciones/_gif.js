// Zyrix Bot © Axelix09
import { createHash } from 'node:crypto'
import { mkdir, mkdtemp, readFile, readdir, rm, stat, utimes, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { ffmpeg } from '../multimedia/_multimedia.js'

export const CARPETA = path.join(tmpdir(), 'zyrix-gifs')

const MAX_DESCARGA = 8 * 1024 * 1024

const MAX_SALIDA = 6 * 1024 * 1024

const MAX_CACHE = 160

const TIEMPO_DESCARGA = 15000

const MAX_CONVERSIONES = 2

let activas = 0

const cola = []

const entrar = () => {
  if (activas < MAX_CONVERSIONES) {
    activas++
    return Promise.resolve()
  }
  return new Promise((resolver) => cola.push(resolver))
}

const salir = () => {
  const siguiente = cola.shift()
  if (siguiente) siguiente()
  else activas--
}

export const descargar = async (url) => {
  const { protocol } = new URL(url)
  if (protocol !== 'https:' && protocol !== 'http:') throw new Error('Dirección no permitida')
  const respuesta = await fetch(url, { signal: AbortSignal.timeout(TIEMPO_DESCARGA) })
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`)
  if (Number(respuesta.headers.get('content-length') || 0) > MAX_DESCARGA) throw new Error('GIF demasiado pesado')
  const datos = Buffer.from(await respuesta.arrayBuffer())
  if (datos.length > MAX_DESCARGA) throw new Error('GIF demasiado pesado')
  return datos
}

export const aMp4 = async (datos) => {
  const carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-gif-'))
  try {
    const origen = path.join(carpeta, 'entrada.gif')
    const salida = path.join(carpeta, 'salida.mp4')
    await writeFile(origen, datos)
    await ffmpeg([
      '-i', origen, '-t', '8', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27',
      '-vf', 'fps=15,scale=trunc(min(480\\,iw)/2)*2:-2:flags=lanczos,format=yuv420p',
      '-movflags', '+faststart', '-fs', String(MAX_SALIDA), salida
    ])
    return await readFile(salida)
  } finally {
    await rm(carpeta, { recursive: true, force: true }).catch(() => {})
  }
}

export const archivoCache = (url) => path.join(CARPETA, `${createHash('sha1').update(url).digest('hex').slice(0, 20)}.mp4`)

const podar = async () => {
  const nombres = await readdir(CARPETA)
  if (nombres.length <= MAX_CACHE) return
  const datos = await Promise.all(nombres.map(async (n) => ({ n, t: (await stat(path.join(CARPETA, n))).mtimeMs })))
  const sobran = datos.sort((a, b) => a.t - b.t).slice(0, nombres.length - MAX_CACHE)
  await Promise.all(sobran.map(({ n }) => rm(path.join(CARPETA, n), { force: true })))
}

export const obtenerVideo = async (url, { bajar = descargar } = {}) => {
  const archivo = archivoCache(url)
  try {
    const guardado = await readFile(archivo)
    if (guardado.length) {
      const ahora = new Date()
      await utimes(archivo, ahora, ahora).catch(() => {})
      return guardado
    }
  } catch {}
  await entrar()
  try {
    const video = await aMp4(await bajar(url))
    await mkdir(CARPETA, { recursive: true })
    await writeFile(archivo, video)
    podar().catch(() => {})
    return video
  } finally {
    salir()
  }
}
