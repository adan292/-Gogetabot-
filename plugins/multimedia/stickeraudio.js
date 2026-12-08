// Zyrix Bot © Axelix09
import path from 'node:path'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { sock } from '../../src/contexto.js'
import { ffmpeg, mimetype, EXTENSION, MAX_ENTRADA, esVideo, esImagen, esAudio } from './_multimedia.js'
import {
  DURACION_MAXIMA, duracionDeMedia, duracionDeWebp, esWebp, esWebpAnimado,
  tieneAudio, audioOpus, stickerAnimado, enviarSonoro, ponerExifWebp
} from './_sonoro.js'

const esSticker = (ctx) => ctx?.media?.type === 'sticker' || mimetype(ctx) === 'image/webp'

const tipoDe = (ctx) => {
  if (!ctx?.media) return null
  if (esSticker(ctx)) return 'sticker'
  if (esVideo(ctx)) return 'video'
  if (esImagen(ctx)) return 'imagen'
  if (esAudio(ctx)) return 'audio'
  return null
}

const bajar = async (ctx) => {
  const datos = await ctx.download()
  if (!datos?.byteLength) throw new Error('No pude descargar ese archivo.')
  if (datos.byteLength > MAX_ENTRADA) throw new Error('El archivo supera el límite de 20 MB.')
  return Buffer.from(datos)
}

export default {
  nombres: ['stickeraudio', 'stickersonido', 'sa'],
  reaccion: '🎵',
  descripcion: 'convierte un video con sonido en sticker sonoro, o une un sticker/imagen con un audio',
  uso: 'sa Pack | Autor (video con sonido, o sticker/imagen con un audio citado)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const citado = m.getQuoted?.()
    const fuentes = [m, citado].filter(Boolean)
    const visual = fuentes.find((c) => ['sticker', 'video', 'imagen'].includes(tipoDe(c)))
    const sonido = fuentes.find((c) => tipoDe(c) === 'audio')

    if (!visual) {
      return m.reply(
        'Mandá un video con sonido y usá el comando para volverlo sticker sonoro 🔊\n' +
        'O respondé a un sticker o imagen con un audio citado para unirlos.\n' +
        'Opcional: *sa MiPack | MiAutor* para renombrar el pack.'
      )
    }

    const embebido = tipoDe(visual) === 'sticker'
      ? visual.message?.stickerMessage?.audioMessage || null
      : null

    if (!sonido && !embebido && tipoDe(visual) !== 'video') {
      return m.reply('Falta el audio 🎧 Respondé a un audio con el sticker citado (o al revés) para unirlos.')
    }

    const bruto = (m.argText || '').trim()
    const [packPedido, autorPedido] = bruto.split('|').map((s) => s.trim())

    await m.react('⏳')
    let carpeta
    try {
      carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-sa-'))

      const tipoVisual = tipoDe(visual)
      let stickerBuf = await bajar(visual)

      let audioBruto
      let objetivo = DURACION_MAXIMA

      if (tipoVisual === 'video') {
        audioBruto = sonido ? await bajar(sonido) : stickerBuf
        objetivo = Math.min(Number(visual.media.seconds) || DURACION_MAXIMA, DURACION_MAXIMA)
      } else if (sonido) {
        audioBruto = await bajar(sonido)
      } else if (embebido) {
        audioBruto = Buffer.from(await sock.downloadMedia({ audioMessage: embebido }))
      }

      const tipoAudioCtx = sonido || (tipoVisual === 'video' ? visual : null)
      const entradaAudio = path.join(carpeta, `audio.${(tipoAudioCtx && EXTENSION[mimetype(tipoAudioCtx)]) || 'bin'}`)
      await writeFile(entradaAudio, audioBruto)
      if (!(await tieneAudio(entradaAudio))) {
        throw new Error(tipoVisual === 'video' && !sonido
          ? 'Ese video no tiene pista de audio 🔇 Probá con .ssin para un sticker sin sonido.'
          : 'Ese archivo no tiene pista de audio 🔇')
      }
      const segundosAudio = await duracionDeMedia(entradaAudio)
      objetivo = Math.min(segundosAudio || objetivo, objetivo, DURACION_MAXIMA)

      if (esWebp(stickerBuf)) {
        if (!esWebpAnimado(stickerBuf)) {
          const entrada = path.join(carpeta, 'sticker.webp')
          await writeFile(entrada, stickerBuf)
          const frame = path.join(carpeta, 'frame.png')
          await ffmpeg(['-i', entrada, '-frames:v', '1', frame])
          stickerBuf = await stickerAnimado(frame, path.join(carpeta, 'animado.webp'), { imagen: true, segundos: objetivo })
        }
      } else {
        const ext = EXTENSION[mimetype(visual)] || (tipoVisual === 'video' ? 'mp4' : 'jpg')
        const entrada = path.join(carpeta, `visual.${ext}`)
        await writeFile(entrada, stickerBuf)
        stickerBuf = await stickerAnimado(entrada, path.join(carpeta, 'sticker.webp'), {
          imagen: tipoVisual !== 'video',
          segundos: objetivo
        })
      }

      if (packPedido) {
        stickerBuf = ponerExifWebp(stickerBuf, packPedido.slice(0, 60), (autorPedido || m.pushName || packPedido).slice(0, 60))
      }

      const { audio, duracion } = await audioOpus(audioBruto, { duracion: objetivo })
      const duracionSticker = (await duracionDeWebp(stickerBuf)) || duracion

      await enviarSonoro(m.chat, { sticker: stickerBuf, audio, seconds: duracionSticker, quoted: m.event })
      await m.react('✅')
      if (packPedido) {
        await m.reply(`🔊 *STICKER SONORO*\n✦ *Pack:* ${packPedido.slice(0, 60)}\n✦ *Autor:* ${(autorPedido || m.pushName || packPedido).slice(0, 60)}`)
      }
    } catch (error) {
      await m.react('❌')
      await m.reply(`⚠️ ${error?.message || 'No pude crear el sticker con audio.'}`)
    } finally {
      await rm(carpeta, { recursive: true, force: true }).catch(() => {})
    }
  }
}
