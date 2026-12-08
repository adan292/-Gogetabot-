// Zyrix Bot © Axelix09
import { randomBytes } from 'node:crypto'
import { content } from '@axel-dev09/zyrix'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ejecutar, ffmpeg } from './_multimedia.js'

export const DURACION_MAXIMA = 12
export const AUDIO_MAX_BYTES = 950000
export const STICKER_MAX_BYTES = 1000000

export const esWebp = (buf) =>
  buf.length >= 12 &&
  buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
  buf.subarray(8, 12).toString('ascii') === 'WEBP'

export const esWebpAnimado = (buffer) =>
  Buffer.isBuffer(buffer) && buffer.length > 30 && esWebp(buffer) && buffer.indexOf('ANMF') !== -1

const leerUint24 = (buffer, offset) => buffer[offset] | (buffer[offset + 1] << 8) | (buffer[offset + 2] << 16)

export const duracionDeWebp = async (buffer) => {
  if (!Buffer.isBuffer(buffer) || !esWebp(buffer)) return null
  let duracionMs = 0
  let animado = false
  for (let pos = 12; pos + 8 <= buffer.length;) {
    const fourcc = buffer.subarray(pos, pos + 4).toString('ascii')
    const size = buffer.readUInt32LE(pos + 4)
    const payload = pos + 8
    if (payload + size > buffer.length) break
    if (fourcc === 'ANIM') animado = true
    if (fourcc === 'ANMF') {
      animado = true
      if (size >= 16) duracionMs += leerUint24(buffer, payload + 12)
    }
    pos = payload + size + (size % 2)
  }
  if (animado && duracionMs > 0) return duracionMs / 1000
  return null
}

const extraerDuracion = (salida) => {
  const m = /Duration:\s*(\d+):(\d+):(\d+)\.(\d+)/.exec(String(salida))
  if (!m) return null
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(`0.${m[4]}`)
}

export const duracionDeMedia = async (archivo) => {
  try {
    const r = await ejecutar('ffmpeg', ['-hide_banner', '-i', archivo], { timeout: 15000, maxBuffer: 1024 * 1024 })
    return extraerDuracion(r.stderr)
  } catch (error) {
    return extraerDuracion(error?.stderr)
  }
}

export const tieneAudio = async (archivo) => {
  try {
    const r = await ejecutar('ffmpeg', ['-hide_banner', '-i', archivo], { timeout: 15000, maxBuffer: 1024 * 1024 })
    return /Stream #.*Audio:/.test(String(r.stderr))
  } catch (error) {
    return /Stream #.*Audio:/.test(String(error?.stderr))
  }
}

const PERFILES = [
  { fps: 12, calidad: 75 },
  { fps: 10, calidad: 60 },
  { fps: 8, calidad: 45 },
  { fps: 6, calidad: 30 }
]

export const stickerAnimado = async (entrada, salida, { imagen = false, segundos = DURACION_MAXIMA } = {}) => {
  const limite = Math.min(Math.max(Number(segundos) || DURACION_MAXIMA, 1), DURACION_MAXIMA)
  const filtros = 'scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000'
  let webp = null
  for (const { fps, calidad } of imagen ? PERFILES.slice(0, 1) : PERFILES) {
    await ffmpeg([
      ...(imagen ? ['-loop', '1'] : []),
      '-t', limite.toFixed(2),
      '-i', entrada,
      '-vf', `fps=${fps},${filtros}`,
      '-an', '-sn', '-dn',
      '-c:v', 'libwebp', '-lossless', '0', '-compression_level', '5', '-q:v', String(calidad),
      '-loop', '0',
      '-f', 'webp', salida
    ])
    webp = await readFile(salida)
    if (imagen || webp.length <= 480000) return webp
  }
  return webp
}

export const audioOpus = async (buffer, { duracion = DURACION_MAXIMA } = {}) => {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('el audio quedó vacío.')
  const carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-opus-'))
  try {
    const entrada = path.join(carpeta, 'entrada.bin')
    const intermedio = path.join(carpeta, 'medio.ogg')
    const salida = path.join(carpeta, 'salida.ogg')
    await writeFile(entrada, buffer)
    if (!(await tieneAudio(entrada))) throw new Error('la entrada no tiene pista de audio.')
    const origen = await duracionDeMedia(entrada)
    const limite = Math.max(0.5, Math.min(duracion, origen ?? duracion))
    await ffmpeg(['-i', entrada, '-map', '0:a:0', '-vn', '-sn', '-dn', '-t', limite.toFixed(3), '-ac', '2', '-ar', '48000', '-c:a', 'libopus', '-b:a', '64k', '-application', 'audio', '-f', 'ogg', intermedio])
    let audio = null
    let ultimoError = null
    for (const kbps of [32, 24, 16]) {
      try {
        await ffmpeg(['-i', intermedio, '-map', '0:a:0', '-vn', '-sn', '-dn', '-ac', '1', '-ar', '48000', '-c:a', 'libopus', '-b:a', `${kbps}k`, '-application', 'audio', '-map_metadata', '-1', '-f', 'ogg', salida])
        audio = await readFile(salida)
        if (!audio.length) throw new Error('el audio quedó vacío.')
        if (audio.length <= AUDIO_MAX_BYTES) break
        audio = null
      } catch (error) {
        ultimoError = error
        audio = null
      }
    }
    if (!audio) throw ultimoError || new Error('No pude convertir el audio.')
    if (audio.length > AUDIO_MAX_BYTES) {
      throw new Error(`El audio pesa ${Math.round(audio.length / 1024)} KB y el máximo es ${Math.round(AUDIO_MAX_BYTES / 1024)} KB; probá con uno más corto.`)
    }
    return { audio, duracion: Math.max(1, Math.round(limite)) }
  } finally {
    await rm(carpeta, { recursive: true, force: true }).catch(() => {})
  }
}

const CACHE_MAX = 120
const CACHE_AUDIO_MAX_BYTES = 4 * 1024 * 1024
const stickersSonoros = new Map()
const indicePorSticker = new Map()

const limpiarCache = () => {
  while (stickersSonoros.size > CACHE_MAX) {
    stickersSonoros.delete(stickersSonoros.keys().next().value)
  }
  let total = 0
  for (const entrada of stickersSonoros.values()) total += entrada.audio?.length || 0
  for (const [clave, entrada] of stickersSonoros) {
    if (total <= CACHE_AUDIO_MAX_BYTES) break
    total -= entrada.audio?.length || 0
    stickersSonoros.delete(clave)
  }
}

export const recordarSonoro = (id, stickerMessage, audio = null) => {
  if (!id || !stickerMessage?.audioMessage) return
  const previo = stickersSonoros.get(id)
  stickersSonoros.delete(id)
  stickersSonoros.set(id, {
    audioMessage: stickerMessage.audioMessage,
    seconds: stickerMessage.audioMessage.seconds || previo?.seconds || null,
    audio: Buffer.isBuffer(audio) && audio.length ? audio : (previo?.audio || null)
  })
  const hash = Buffer.isBuffer(stickerMessage.fileSha256) ? stickerMessage.fileSha256.toString('hex') : null
  if (hash) indicePorSticker.set(hash, id)
  limpiarCache()
}

export const sonoroRecordado = (id, sticker = null) => {
  if (id) {
    const directo = stickersSonoros.get(id)
    if (directo) return directo
  }
  const hash = Buffer.isBuffer(sticker?.fileSha256) ? sticker.fileSha256.toString('hex') : null
  const porHash = hash ? indicePorSticker.get(hash) : null
  return (porHash && stickersSonoros.get(porHash)) || null
}

const subirMedio = async (datos, tipo, mimetype) => {
  const { url, directPath, mediaKey, fileEncSha256, fileSha256, fileLength } = await sock.uploadMedia(datos, tipo)
  return { url, directPath, mediaKey, fileEncSha256, fileSha256, fileLength, mimetype, mediaKeyTimestamp: Math.floor(Date.now() / 1000) }
}

export const enviarSonoro = async (chat, { sticker, audio, seconds, quoted }) => {
  if (!Buffer.isBuffer(sticker) || !sticker.length) throw new Error('el sticker quedó vacío.')
  if (!Buffer.isBuffer(audio) || !audio.length) throw new Error('el audio quedó vacío.')
  if (sticker.length > STICKER_MAX_BYTES) {
    throw new Error(`El sticker pesa ${Math.round(sticker.length / 1024)} KB y el máximo es ${Math.round(STICKER_MAX_BYTES / 1024)} KB.`)
  }
  if (audio.length > AUDIO_MAX_BYTES) {
    throw new Error(`El audio pesa ${Math.round(audio.length / 1024)} KB y el máximo es ${Math.round(AUDIO_MAX_BYTES / 1024)} KB.`)
  }
  if (!esWebpAnimado(sticker)) throw new Error('WhatsApp solo reproduce el audio de un sticker animado.')
  const segundos = Math.min(Math.max(Math.round(seconds || DURACION_MAXIMA), 1), DURACION_MAXIMA)
  const [stickerSubido, audioSubido] = await Promise.all([
    subirMedio(sticker, 'sticker', 'image/webp'),
    subirMedio(audio, 'audio', 'audio/ogg; codecs=opus')
  ])
  const message = content.buildMessage({
    stickerMessage: {
      ...stickerSubido,
      isAnimated: true,
      audioMessage: { ...audioSubido, seconds: segundos }
    }
  }, { quoted })
  const enviado = await sock.sendMessage(chat, {
    audioStickerMessage: { message },
    messageContextInfo: { messageSecret: randomBytes(32) }
  }, { waitAck: true, expiration: 0 })
  recordarSonoro(enviado?.key?.id, message.stickerMessage, audio)
  return enviado
}

const crearExif = (packname, author) => {
  const json = Buffer.from(JSON.stringify({
    'sticker-pack-id': 'zyrix-bot',
    'sticker-pack-name': packname,
    'sticker-pack-publisher': author,
    emojis: ['✨']
  }), 'utf8')
  const cabecera = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00, 0x00, 0x00
  ])
  cabecera.writeUInt32LE(json.length, 14)
  return Buffer.concat([cabecera, json])
}

const medidasWebp = (chunks) => {
  let width = 512
  let height = 512
  let alpha = chunks.some((c) => c.fourcc === 'ALPH')
  const vp8 = chunks.find((c) => c.fourcc === 'VP8 ')?.data
  if (vp8 && vp8.length >= 10 && vp8[3] === 0x9d && vp8[4] === 0x01 && vp8[5] === 0x2a) {
    width = (vp8.readUInt16LE(6) & 0x3fff) || 512
    height = (vp8.readUInt16LE(8) & 0x3fff) || 512
  }
  const vp8l = chunks.find((c) => c.fourcc === 'VP8L')?.data
  if (vp8l && vp8l.length >= 5 && vp8l[0] === 0x2f) {
    const bits = vp8l.readUInt32LE(1)
    width = (bits & 0x3fff) + 1
    height = ((bits >> 14) & 0x3fff) + 1
    if ((bits >> 28) & 1) alpha = true
  }
  return { width, height, alpha }
}

export const ponerExifWebp = (webp, packname, author) => {
  if (!esWebp(webp)) throw new Error('El sticker no tiene un formato WebP válido.')
  const chunks = []
  for (let pos = 12; pos + 8 <= webp.length;) {
    const fourcc = webp.subarray(pos, pos + 4).toString('ascii')
    const size = webp.readUInt32LE(pos + 4)
    const fin = Math.min(pos + 8 + size, webp.length)
    if (fourcc !== 'EXIF') chunks.push({ fourcc, data: Buffer.from(webp.subarray(pos + 8, fin)) })
    pos += 8 + size + (size & 1)
  }

  if (chunks[0]?.fourcc === 'VP8X' && chunks[0].data.length >= 10) {
    chunks[0].data[0] |= 0x08
  } else {
    const { width, height, alpha } = medidasWebp(chunks)
    const vp8x = Buffer.alloc(10)
    vp8x[0] = 0x08 | (alpha ? 0x10 : 0)
    vp8x.writeUIntLE(width - 1, 4, 3)
    vp8x.writeUIntLE(height - 1, 7, 3)
    chunks.unshift({ fourcc: 'VP8X', data: vp8x })
  }

  chunks.push({ fourcc: 'EXIF', data: crearExif(packname, author) })

  const partes = []
  let total = 4
  for (const { fourcc, data } of chunks) {
    const head = Buffer.alloc(8)
    head.write(fourcc, 0, 4, 'ascii')
    head.writeUInt32LE(data.length, 4)
    partes.push(head, data)
    total += 8 + data.length
    if (data.length & 1) {
      partes.push(Buffer.from([0]))
      total++
    }
  }

  const riff = Buffer.alloc(12)
  riff.write('RIFF', 0, 4, 'ascii')
  riff.writeUInt32LE(total, 4)
  riff.write('WEBP', 8, 4, 'ascii')
  return Buffer.concat([riff, ...partes])
}
