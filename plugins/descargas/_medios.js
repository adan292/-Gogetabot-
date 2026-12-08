// Zyrix Bot © Axelix09
import { createWriteStream } from 'node:fs'
import { mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import { randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Readable, Transform } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { sock, cfg } from '../../src/contexto.js'
import { ffmpeg } from '../multimedia/_multimedia.js'

const MB = 1024 * 1024

// WhatsApp corta los captions de imagen, video y documento en 1024 caracteres: si el texto
// pasa de ahí el mensaje no se entrega. Todo lo que viaje como caption pasa por acá.
export const LIMITE_CAPTION = 1024

export const leyenda = (texto, max = LIMITE_CAPTION) => {
  if (typeof texto !== 'string') return texto
  const puntos = [...texto]
  if (puntos.length <= max) return texto
  return `${puntos.slice(0, max - 1).join('').replace(/[\s.,;:]+$/, '')}…`
}

const AGENTE = 'Mozilla/5.0 (Linux; Android 11; Redmi Note 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'

const MIMES = {
  zip: 'application/zip', rar: 'application/vnd.rar', '7z': 'application/x-7z-compressed', pdf: 'application/pdf',
  apk: 'application/vnd.android.package-archive', xapk: 'application/octet-stream', mp3: 'audio/mpeg', mp4: 'video/mp4',
  txt: 'text/plain', json: 'application/json', doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
}

export const limiteMB = () => cfg.descargas?.maxMB ?? 100

export const mimeDe = (nombre) => MIMES[String(nombre).split('.').pop().toLowerCase()] || 'application/octet-stream'

export const megas = (texto) => {
  const m = /([\d.,]+)\s*(KB|MB|GB)/i.exec(String(texto || ''))
  if (!m) return null
  const valor = Number(m[1].replace(',', '.'))
  if (!Number.isFinite(valor)) return null
  return m[2].toUpperCase() === 'GB' ? valor * 1024 : m[2].toUpperCase() === 'KB' ? valor / 1024 : valor
}

export const esUrlPublica = (texto) => {
  try {
    const { protocol, hostname } = new URL(texto)
    if (protocol !== 'https:' && protocol !== 'http:') return false
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
    if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) return false
    if (/^(127\.|10\.|0\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host)) return false
    if (host.includes(':') && (host === '::1' || /^(fc|fd|fe80)/.test(host))) return false
    return true
  } catch {
    return false
  }
}

const CARPETA = join(tmpdir(), 'zyrix-descargas')
const VIDA_TMP = 60 * 60 * 1000

let preparada

const prepararCarpeta = () =>
  (preparada ??= mkdir(CARPETA, { recursive: true }).then(async () => {
    for (const nombre of await readdir(CARPETA).catch(() => [])) {
      const ruta = join(CARPETA, nombre)
      const info = await stat(ruta).catch(() => null)
      if (info && Date.now() - info.mtimeMs > VIDA_TMP) await rm(ruta, { force: true }).catch(() => {})
    }
  }))

const extensionDe = (url, nombre, porDefecto) => {
  const deNombre = /\.([a-z0-9]{2,5})$/i.exec(String(nombre || ''))?.[1]
  if (deNombre) return deNombre.toLowerCase()
  try {
    const deUrl = /\.([a-z0-9]{2,5})$/i.exec(new URL(url).pathname)?.[1]
    if (deUrl) return deUrl.toLowerCase()
  } catch {}
  return porDefecto
}

const borrar = (...archivos) => Promise.all(archivos.flat().filter(Boolean).map((a) => rm(a, { force: true }).catch(() => {})))

const fetchPublica = async (url, opciones) => {
  let actual = url
  for (let intento = 0; intento < 6; intento++) {
    if (!esUrlPublica(actual)) throw new Error('La dirección del archivo no es válida.')
    const respuesta = await fetch(actual, { ...opciones, redirect: 'manual' })
    if (respuesta.status < 300 || respuesta.status >= 400) return respuesta
    const destino = respuesta.headers.get('location')
    if (!destino) throw new Error('El servidor devolvió una redirección sin destino.')
    actual = new URL(destino, actual).href
  }
  throw new Error('El servidor encadenó demasiadas redirecciones.')
}

export const descargarTmp = async (url, { headers = {}, maxMB = limiteMB(), ext = 'bin' } = {}) => {
  if (!esUrlPublica(url)) throw new Error('La dirección del archivo no es válida.')
  await prepararCarpeta()
  const respuesta = await fetchPublica(url, { headers: { 'User-Agent': AGENTE, ...headers }, signal: AbortSignal.timeout(120000) })
  if (!respuesta.ok) throw new Error(`El servidor del archivo respondió ${respuesta.status}.`)
  if (Number(respuesta.headers.get('content-length') || 0) > maxMB * MB) throw new Error(`El archivo supera los ${maxMB} MB.`)
  if (!respuesta.body) throw new Error('El servidor del archivo no devolvió datos.')
  const archivo = join(CARPETA, `${randomUUID()}.${ext}`)
  let total = 0
  const limite = new Transform({
    transform(parte, _codificacion, listo) {
      total += parte.length
      if (total > maxMB * MB) return listo(new Error(`El archivo supera los ${maxMB} MB.`))
      listo(null, parte)
    }
  })
  try {
    await pipeline(Readable.fromWeb(respuesta.body), limite, createWriteStream(archivo))
    if (!total) throw new Error('El archivo llegó vacío.')
  } catch (error) {
    await borrar(archivo)
    throw error
  }
  return archivo
}

export const descargarBuffer = async (url, { headers = {}, maxMB = limiteMB(), ext } = {}) => {
  const archivo = await descargarTmp(url, { headers, maxMB, ext: ext || extensionDe(url, null, 'bin') })
  try {
    return await readFile(archivo)
  } finally {
    await borrar(archivo)
  }
}

const conTmp = async (url, enviar, { headers, ext, maxMB } = {}) => {
  const archivo = await descargarTmp(url, { headers, maxMB, ext })
  try {
    try {
      return await enviar({ path: archivo })
    } catch (primero) {
      const datos = await readFile(archivo).catch(() => {
        throw primero
      })
      return await enviar(datos)
    }
  } finally {
    await borrar(archivo)
  }
}

const TOPE_VIDEO = 16 * MB

export const enviarVideo = async (m, url, caption, headers) => {
  const archivo = await descargarTmp(url, { headers, ext: extensionDe(url, null, 'mp4') })
  const comprimido = join(CARPETA, `${randomUUID()}.mp4`)
  try {
    const info = await stat(archivo).catch(() => null)
    let ruta = archivo
    if (info && info.size > TOPE_VIDEO) {
      try {
        await ffmpeg(['-i', archivo, '-vf', 'scale=640:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '30', '-map', '0:v:0', '-map', '0:a:0?', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', comprimido])
        const leve = await stat(comprimido).catch(() => null)
        if (leve && leve.size <= TOPE_VIDEO) ruta = comprimido
      } catch {}
    }
    const leyendaVideo = leyenda(caption)
    if (ruta === archivo && info && info.size > TOPE_VIDEO) {
      return await sock.sendMessage(m.chat, {
        document: { path: archivo },
        fileName: 'video.mp4',
        mimetype: 'video/mp4',
        caption: leyenda(`${caption ? `${caption}\n` : ''}📦 Pesa más de 16 MB, lo mandé como documento.`)
      })
    }
    try {
      return await sock.sendMessage(m.chat, { video: { path: ruta }, caption: leyendaVideo, mimetype: 'video/mp4' }, { quoted: m.event })
    } catch (primero) {
      const datos = await readFile(ruta).catch(() => {
        throw primero
      })
      return await sock.sendMessage(m.chat, { video: datos, caption: leyendaVideo, mimetype: 'video/mp4' }, { quoted: m.event })
    }
  } finally {
    await borrar(archivo, comprimido)
  }
}

// Imagen ya descargada (Buffer): no vuelve a pedirla a la red.
export const enviarImagenDatos = (m, datos, caption) =>
  sock.sendMessage(m.chat, { image: datos, caption: leyenda(caption) }, { quoted: m.event })

export const enviarImagen = (m, url, caption, headers) =>
  conTmp(url, (media) => sock.sendMessage(m.chat, { image: media, caption: leyenda(caption) }, { quoted: m.event }), { headers, ext: extensionDe(url, null, 'jpg'), maxMB: 25 })

// Igual que enviarImagen, pero con la ficha como red de seguridad: si la foto no se pudo
// mandar o WhatsApp no confirmó la entrega, el texto sale igual y no se pierde el mensaje.
export const enviarImagenTexto = async (m, url, caption, headers) => {
  try {
    const envio = await enviarImagen(m, url, caption, headers)
    if (envio?.status !== 'unconfirmed') return envio
  } catch {}
  if (typeof caption === 'string' && caption) await m.reply(caption)
  return { status: 'sent', texto: true }
}

const mimetypeDeAudio = (datos) => {
  if (!datos || datos.length < 12) return null
  if (datos.subarray(0, 4).toString('hex') === '1a45dfa3') return 'audio/webm; codecs=opus'
  if (datos.subarray(4, 8).toString('latin1') === 'ftyp') return 'audio/mp4'
  if (datos.subarray(0, 4).toString('latin1') === 'OggS') return 'audio/ogg; codecs=opus'
  if (datos.subarray(0, 3).toString('latin1') === 'ID3' || (datos[0] === 0xff && (datos[1] & 0xe0) === 0xe0)) return 'audio/mpeg'
  return null
}

export const enviarAudio = async (m, url, opciones = {}) => {
  const archivo = await descargarTmp(url, { ext: extensionDe(url, opciones.fileName, 'mp3') })
  const convertida = join(CARPETA, `${randomUUID()}.mp3`)
  try {
    const datos = await readFile(archivo)
    const original = mimetypeDeAudio(datos) || opciones.mimetype || 'audio/mpeg'
    let ruta = archivo
    let mimetype = original
    if (original !== 'audio/mpeg') {
      try {
        await ffmpeg(['-i', archivo, '-vn', '-ac', '2', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k', convertida])
        ruta = convertida
        mimetype = 'audio/mpeg'
      } catch (error) {
        if (original.startsWith('audio/webm')) throw new Error('El audio llegó en un formato que WhatsApp no reproduce y no pude convertirlo.')
      }
    }
    try {
      return await sock.sendMessage(m.chat, { audio: { path: ruta }, mimetype }, { quoted: m.event })
    } catch {
      const finales = await readFile(ruta)
      return await sock.sendMessage(m.chat, { audio: finales, mimetype }, { quoted: m.event })
    }
  } finally {
    await borrar(archivo, convertida)
  }
}

export const enviarDocumento = (m, url, { fileName, mimetype = mimeDe(fileName), caption, headers } = {}) =>
  conTmp(url, (media) => sock.sendMessage(m.chat, { document: media, fileName, mimetype, caption: leyenda(caption) }, { quoted: m.event }), { headers, ext: extensionDe(url, fileName, 'bin'), maxMB: limiteMB() })

export const enviarAlbum = async (m, urls, caption, headers) => {
  const lista = urls.filter(esUrlPublica).slice(0, 10)
  const resultados = await Promise.allSettled(lista.map((u) => descargarTmp(u, { headers, maxMB: 15, ext: extensionDe(u, null, 'jpg') })))
  const archivos = resultados.filter((r) => r.status === 'fulfilled').map((r) => r.value)
  if (!archivos.length) throw new Error('No pude bajar las imágenes.')
  const leyendaAlbum = leyenda(caption)
  const mandar = (medios) =>
    medios.length === 1
      ? sock.sendMessage(m.chat, { image: medios[0], caption: leyendaAlbum }, { quoted: m.event })
      : sock.sendAlbum(m.chat, medios.map((image, i) => ({ image, ...(i === 0 ? { caption: leyendaAlbum } : {}) })), { quoted: m.event })
  try {
    try {
      return await mandar(archivos.map((path) => ({ path })))
    } catch (primero) {
      const buffers = await Promise.all(archivos.map((a) => readFile(a))).catch(() => {
        throw primero
      })
      return await mandar(buffers)
    }
  } finally {
    await borrar(archivos)
  }
}
