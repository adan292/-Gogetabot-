// Zyrix Bot © Axelix09
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { cfg } from '../../src/contexto.js'

export const ejecutar = promisify(execFile)

export const MAX_ENTRADA = 20 * 1024 * 1024

export const MAX_SALIDA = 9 * 1024 * 1024

export const MAX_TIEMPO = 45000

export const EXTENSION = {
  image: 'jpg', video: 'mp4', audio: 'bin', sticker: 'webp',
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
  'video/mp4': 'mp4', 'video/3gpp': '3gp', 'audio/mpeg': 'mp3', 'audio/ogg': 'ogg',
  'audio/opus': 'ogg', 'audio/mp4': 'm4a', 'application/octet-stream': 'bin'
}

export const ffmpeg = async (args) => {
  try {
    await ejecutar('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
      timeout: MAX_TIEMPO,
      maxBuffer: 1024 * 1024
    })
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error('No está instalado FFmpeg en el servidor del bot.')
    if (error.killed) throw new Error('La conversión tardó demasiado. Probá con un archivo más corto.')
    const detalle = String(error.stderr || error.message || '').trim().split('\n').at(-1)
    throw new Error(detalle || 'No pude convertir ese archivo. Revisá que el formato sea compatible.')
  }
}

export const fuente = (m) => m.hasMedia ? m : m.getQuoted?.()

export const mimetype = (ctx) => String(ctx?.media?.mimetype || '').toLowerCase()

export const esVideo = (ctx) => ctx?.media?.type === 'video' || mimetype(ctx).startsWith('video/') || mimetype(ctx) === 'image/gif'

export const esImagen = (ctx) => ctx?.media?.type === 'image' || ctx?.media?.type === 'sticker' || mimetype(ctx).startsWith('image/')

export const esAudio = (ctx) => ctx?.media?.type === 'audio' || mimetype(ctx).startsWith('audio/')

export const conArchivo = async (m, tipos, proceso) => {
  const ctx = fuente(m)
  if (!ctx?.media) return m.reply('Adjuntá una imagen, video, GIF, audio o sticker, o respondé a uno con el comando.')
  if (!tipos(ctx)) return m.reply(`Ese tipo de archivo no sirve para esta conversión. Revisá el uso en ${cfg.prefijos?.[0] || ''}menu multimedia.`)
  let entrada
  try {
    entrada = await ctx.download()
  } catch (error) {
    return m.reply(`No pude descargar el adjunto: ${error?.message || 'error de lectura'}`)
  }
  if (!entrada?.byteLength) return m.reply('El archivo llegó vacío o no se pudo leer.')
  if (entrada.byteLength > MAX_ENTRADA) return m.reply('El archivo supera el límite de 20 MB.')

  const carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-media-'))
  try {
    const ext = EXTENSION[mimetype(ctx)] || EXTENSION[ctx.media.type] || 'bin'
    const origen = path.join(carpeta, `entrada.${ext}`)
    await writeFile(origen, entrada)
    const resultado = await proceso({ ctx, origen, carpeta, m })
    const salida = await readFile(resultado.path)
    if (!salida.length) return m.reply('La conversión no generó un archivo válido.')
    if (salida.length > MAX_SALIDA) return m.reply('El resultado supera 9 MB. Probá con un archivo más corto o liviano.')
    await resultado.enviar(salida)
  } catch (error) {
    await m.reply(`⚠️ ${error?.message || 'Falló la conversión.'}`)
  } finally {
    await rm(carpeta, { recursive: true, force: true }).catch(() => {})
  }
}

export const adjunto = (m) => ({ quoted: m.event })