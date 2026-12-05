import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { content } from '@axel-dev09/zyrix'
import { sock } from '../../src/contexto.js'
import { identidad } from '../../src/util.js'
import { ejecutar, ffmpeg, esAudio, esImagen, esVideo, mimetype, EXTENSION, MAX_ENTRADA } from './_multimedia.js'

const MAX_AUDIO = 128 * 1024
const MAX_WEBP = 950 * 1024
const MAX_DURACION = 30
const VIGENCIA_AUDIO = 15 * 60 * 1000
const MAX_AUDIOS_GUARDADOS = 50
const audiosGuardados = new Map()
const AUDIO_MIME = 'audio/ogg; codecs=opus'
const FILTRO_WEBP = 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p'

const esWebp = (datos) => datos.toString('ascii', 0, 4) === 'RIFF' && datos.toString('ascii', 8, 12) === 'WEBP'

const bajar = async (ctx) => {
  const datos = await ctx.download()
  if (!datos?.byteLength) throw new Error('No pude descargar ese archivo.')
  if (datos.byteLength > MAX_ENTRADA) throw new Error('El archivo supera el límite de 20 MB.')
  return Buffer.from(datos)
}

async function prepararAudio(entrada, salida) {
  const { stdout: pistas } = await ejecutar('ffprobe', [
    '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=index',
    '-of', 'csv=p=0', entrada
  ], { timeout: 6000 })
  if (!pistas.trim()) return null

  for (const bitrate of [64, 48, 32, 24]) {
    await ffmpeg([
      '-nostdin', '-i', entrada, '-t', String(MAX_DURACION), '-map', '0:a:0',
      '-vn', '-sn', '-dn', '-af', 'asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,aresample=48000:async=1:first_pts=0',
      '-c:a', 'libopus', '-b:a', `${bitrate}k`, '-vbr', 'on', '-ac', '1', '-ar', '48000',
      '-map_metadata', '-1', '-f', 'ogg', salida
    ])
    const audio = await readFile(salida)
    if (audio.length > MAX_AUDIO) continue

    const { stdout } = await ejecutar('ffprobe', [
      '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', salida
    ], { timeout: 6000 })
    const duracion = Number(stdout.trim())
    if (!Number.isFinite(duracion) || duracion <= 0 || !audio.length) {
      throw new Error('La conversión no generó audio válido.')
    }
    return { audio, audioSeconds: Math.min(MAX_DURACION, Math.ceil(duracion)) }
  }
  throw new Error('El audio supera 128 KiB después de convertirlo. Probá con un clip más corto.')
}

async function prepararSticker(datos, entrada, salida, animado, duracion) {
  if (esWebp(datos)) {
    if (datos.length > MAX_WEBP) throw new Error('El sticker WebP supera 950 KiB.')
    return datos
  }

  const video = animado
    ? ['-t', String(duracion), '-vf', `fps=12,${FILTRO_WEBP}`, '-loop', '0', '-c:v', 'libwebp_anim']
    : ['-frames:v', '1', '-vf', FILTRO_WEBP, '-c:v', 'libwebp']
  for (const calidad of [70, 45, 25]) {
    await ffmpeg(['-i', entrada, '-map', '0:v:0', '-an', ...video, '-quality', String(calidad), salida])
    const sticker = await readFile(salida)
    if (esWebp(sticker) && sticker.length <= MAX_WEBP) return sticker
  }
  throw new Error('No pude generar un WebP de hasta 950 KiB. Probá con un clip más corto.')
}

async function subirMedio(datos, tipo, mimetype) {
  const { url, directPath, mediaKey, fileEncSha256, fileSha256, fileLength } = await sock.uploadMedia(datos, tipo)
  return { url, directPath, mediaKey, fileEncSha256, fileSha256, fileLength, mimetype, mediaKeyTimestamp: Math.floor(Date.now() / 1000) }
}

async function enviarStickerAudio(m, sticker, { audio, audioSeconds }) {
  const [stickerSubido, audioSubido] = await Promise.all([
    subirMedio(sticker, 'sticker', 'image/webp'),
    subirMedio(audio, 'audio', AUDIO_MIME)
  ])
  // El primer chunk VP8X guarda el indicador de animación del WebP.
  const isAnimated = sticker.toString('ascii', 12, 16) === 'VP8X' && Boolean(sticker[20] & 0x02)
  const message = content.buildMessage({ stickerMessage: {
    ...stickerSubido,
    isAnimated,
    audioMessage: { ...audioSubido, seconds: audioSeconds }
  } }, { quoted: m.event })

  return sock.sendMessage(m.chat, {
    audioStickerMessage: { message },
    messageContextInfo: { messageSecret: randomBytes(32) }
  })
}

export default {
  nombres: ['stickeraudio', 'stickersonido', 'sa', 'sv'],
  descripcion: 'crea un sticker con sonido desde un video, o combina una imagen o sticker con audio',
  uso: 'sa (respondé a un audio y luego a una imagen o sticker, o respondé a un video con sonido)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const medios = [m, m.getQuoted?.()]
    const visual = medios.find((ctx) => esImagen(ctx) || esVideo(ctx))
    const animado = esVideo(visual)
    const audio = medios.find(esAudio) || (animado && visual)
    const usuario = m.sender ? identidad(sock, m.sender) : null
    for (const [id, guardado] of audiosGuardados) {
      if (guardado.expira <= Date.now()) audiosGuardados.delete(id)
    }
    if (m.argText?.trim().toLowerCase() === 'borrar') {
      const borrado = audiosGuardados.delete(usuario)
      return m.reply(borrado ? 'Borré tu audio guardado.' : 'No tenés un audio guardado.')
    }

    let guardado = audio ? undefined : audiosGuardados.get(usuario)
    if (!audio && (!visual || !guardado)) {
      return m.reply('Respondé a una nota de voz o audio con sa y después a una imagen o sticker con sa. También podés responder a un video con sonido.')
    }
    if (!visual && !usuario) return m.reply('No pude identificar tu usuario para guardar el audio.')
    if (guardado?.enUso) return m.reply('Tu audio guardado ya se está usando en otro sticker.')
    if (guardado) guardado.enUso = true

    let carpeta
    try {
      carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-sa-'))
      let sonido = guardado?.sonido
      let datos
      let entrada = path.join(carpeta, 'visual')
      if (audio) {
        const entradaAudio = path.join(carpeta, `audio.${EXTENSION[mimetype(audio)] || 'bin'}`)
        const datosAudio = await bajar(audio)
        await writeFile(entradaAudio, datosAudio)
        sonido = await prepararAudio(entradaAudio, path.join(carpeta, 'sonido.ogg'))
        if (!sonido) {
          guardado = audio === visual ? audiosGuardados.get(usuario) : undefined
          if (!guardado || guardado.expira <= Date.now()) {
            guardado = undefined
            throw new Error('El archivo no tiene pista de audio. Adjuntá un audio o elegí un video con sonido.')
          }
          if (guardado.enUso) {
            guardado = undefined
            return await m.reply('Tu audio guardado ya se está usando en otro sticker.')
          }
          guardado.enUso = true
          sonido = guardado.sonido
        }
        if (!visual) {
          audiosGuardados.delete(usuario)
          if (audiosGuardados.size >= MAX_AUDIOS_GUARDADOS) {
            audiosGuardados.delete(audiosGuardados.keys().next().value)
          }
          audiosGuardados.set(usuario, { sonido, expira: Date.now() + VIGENCIA_AUDIO })
          return await m.reply('Audio guardado por 15 minutos. Ahora respondé a una imagen o sticker con sa.')
        }

        if (audio === visual) {
          datos = datosAudio
          entrada = entradaAudio
        }
      }

      if (!datos) {
        datos = await bajar(visual)
        await writeFile(entrada, datos)
      }
      const duracion = audio === visual && !guardado ? MAX_DURACION : sonido.audioSeconds
      const sticker = await prepararSticker(datos, entrada, path.join(carpeta, 'sticker.webp'), animado, duracion)
      await enviarStickerAudio(m, sticker, sonido)
      if (guardado && audiosGuardados.get(usuario) === guardado) audiosGuardados.delete(usuario)
    } catch (error) {
      await m.reply(`⚠️ ${error?.message || 'No pude crear el sticker con audio.'}`)
    } finally {
      if (guardado) guardado.enUso = false
      if (carpeta) await rm(carpeta, { recursive: true, force: true }).catch(() => {})
    }
  }
}
