// Zyrix Bot © Axelix09
import path from 'node:path'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { sock } from '../../src/contexto.js'
import { identidad } from '../../src/util.js'
import { ffmpeg, mimetype, EXTENSION, MAX_ENTRADA, esVideo, esImagen, esAudio } from './_multimedia.js'
import {
  DURACION_MAXIMA, duracionDeMedia, duracionDeWebp, esWebp, esWebpAnimado,
  tieneAudio, audioOpus, stickerAnimado, enviarSonoro, ponerExifWebp, sonoroRecordado
} from './_sonoro.js'

const VIGENCIA_AUDIO = 15 * 60 * 1000
const MAX_AUDIOS_GUARDADOS = 50
const audiosGuardados = new Map()

const esSticker = (ctx) => ctx?.media?.type === 'sticker' || mimetype(ctx) === 'image/webp'

const tipoDe = (ctx) => {
  if (!ctx?.media) return null
  if (esSticker(ctx)) return 'sticker'
  if (esVideo(ctx)) return 'video'
  if (esImagen(ctx)) return 'imagen'
  if (esAudio(ctx)) return 'audio'
  return null
}

const limpiarAudiosExpirados = () => {
  const ahora = Date.now()
  for (const [id, guardado] of audiosGuardados) {
    if (guardado.expira <= ahora) audiosGuardados.delete(id)
  }
}

const bajar = async (ctx) => {
  const datos = await ctx.download()
  if (!datos?.byteLength) throw new Error('No pude descargar ese archivo.')
  if (datos.byteLength > MAX_ENTRADA) throw new Error('El archivo supera el límite de 20 MB.')
  return Buffer.from(datos)
}

const obtenerAudioSticker = async (embebido, recordado) => {
  let datos = null
  if (embebido) {
    try {
      datos = Buffer.from(await sock.downloadMedia({ audioMessage: embebido }))
    } catch {}
  }
  if (!datos?.length && recordado?.audio?.length) datos = recordado.audio
  if (!datos?.length) throw new Error('No pude descargar el audio de ese sticker.')
  return datos
}

const resolverAudioGuardado = async (guardado, objetivo) => {
  const limite = Math.min(guardado.segundos || guardado.duracion, objetivo, DURACION_MAXIMA)
  const audioResuelto = limite < guardado.duracion
    ? await audioOpus(guardado.audio, { duracion: limite })
    : { audio: guardado.audio, duracion: guardado.duracion }
  return { limite, sonidoFinal: audioResuelto }
}

const analizarAudio = async (carpeta, buffer, ext = 'bin', mensajeSinAudio = 'Ese archivo no tiene pista de audio 🔇') => {
  const archivo = path.join(carpeta, `audio.${ext}`)
  await writeFile(archivo, buffer)
  if (!(await tieneAudio(archivo))) {
    throw new Error(mensajeSinAudio)
  }
  const segundos = await duracionDeMedia(archivo)
  return Math.min(segundos || DURACION_MAXIMA, DURACION_MAXIMA)
}

const prepararStickerVisual = async (carpeta, visual, tipoVisual, stickerBuf, objetivo) => {
  if (esWebp(stickerBuf)) {
    if (esWebpAnimado(stickerBuf)) return stickerBuf
    const entrada = path.join(carpeta, 'sticker.webp')
    await writeFile(entrada, stickerBuf)
    const frame = path.join(carpeta, 'frame.png')
    await ffmpeg(['-i', entrada, '-frames:v', '1', frame])
    return stickerAnimado(frame, path.join(carpeta, 'animado.webp'), { imagen: true, segundos: objetivo })
  }
  const ext = EXTENSION[mimetype(visual)] || (tipoVisual === 'video' ? 'mp4' : 'jpg')
  const entrada = path.join(carpeta, `visual.${ext}`)
  await writeFile(entrada, stickerBuf)
  return stickerAnimado(entrada, path.join(carpeta, 'sticker.webp'), {
    imagen: tipoVisual !== 'video',
    segundos: objetivo
  })
}

export default {
  nombres: ['stickeraudio', 'stickersonido', 'sa', 'sv'],
  descripcion: 'crea un sticker con sonido desde un video, o combina una imagen, sticker o video con audio',
  uso: 'sa Pack | Autor (respondé a un audio y luego a una imagen, sticker o video, o mandá un video con sonido)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    limpiarAudiosExpirados()
    const usuario = m.sender ? identidad(sock, m.sender) : null
    const bruto = (m.argText || '').trim()

    if (bruto.toLowerCase() === 'borrar') {
      const borrado = Boolean(usuario && audiosGuardados.delete(usuario))
      return m.reply(borrado ? 'Borré tu audio guardado.' : 'No tenés un audio guardado.')
    }

    const citado = m.getQuoted?.()
    const fuentes = [m, citado].filter(Boolean)
    const visual = fuentes.find((c) => ['sticker', 'video', 'imagen'].includes(tipoDe(c)))
    const sonido = fuentes.find((c) => tipoDe(c) === 'audio')
    const tipoVisual = tipoDe(visual)

    if (!visual && !sonido) {
      return m.reply(
        'Respondé a una nota de voz o audio con *sa* y después a una imagen, sticker o video con *sa*.\n' +
        'También podés mandar un video con sonido, o responder a un sticker o imagen con un audio citado.\n' +
        'Opcional: *sa MiPack | MiAutor* para renombrar el pack, o *sa borrar* para borrar tu audio guardado.'
      )
    }

    if (sonido && !visual) {
      if (!usuario) return m.reply('No pude identificar tu usuario para guardar el audio.')
      if (audiosGuardados.get(usuario)?.enUso) {
        return m.reply('Tu audio guardado ya se está usando en otro sticker.')
      }

      await m.react('⏳')
      let carpeta
      try {
        carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-sa-'))
        const datosAudio = await bajar(sonido)
        const segundos = await analizarAudio(carpeta, datosAudio, EXTENSION[mimetype(sonido)] || 'bin')
        const { audio, duracion } = await audioOpus(datosAudio, { duracion: segundos })

        audiosGuardados.delete(usuario)
        if (audiosGuardados.size >= MAX_AUDIOS_GUARDADOS) {
          audiosGuardados.delete(audiosGuardados.keys().next().value)
        }
        audiosGuardados.set(usuario, { audio, duracion, segundos, expira: Date.now() + VIGENCIA_AUDIO })

        await m.react('✅')
        return await m.reply('Audio guardado por 15 minutos. Ahora respondé a una imagen, sticker o video sin sonido con *sa*.')
      } catch (error) {
        await m.react('❌')
        return await m.reply(`⚠️ ${error?.message || 'No pude guardar ese audio.'}`)
      } finally {
        if (carpeta) await rm(carpeta, { recursive: true, force: true }).catch(() => {})
      }
    }

    const embebido = tipoVisual === 'sticker' ? visual.message?.stickerMessage?.audioMessage || null : null
    const recordado = tipoVisual === 'sticker' && !embebido
      ? sonoroRecordado(visual.key?.id, visual.message?.stickerMessage)
      : null

    let guardado = !sonido && tipoVisual !== 'video' && usuario ? audiosGuardados.get(usuario) : undefined
    if (!sonido && tipoVisual !== 'video' && !guardado && !embebido && !recordado?.audioMessage) {
      return m.reply('Falta el audio 🎧 Respondé primero a un audio con *sa* y después a la imagen o sticker, o citalo junto al archivo.')
    }
    if (guardado?.enUso) {
      return m.reply('Tu audio guardado ya se está usando en otro sticker.')
    }
    if (guardado) guardado.enUso = true

    const [packPedido, autorPedido] = bruto.split('|').map((s) => s.trim())

    await m.react('⏳')
    let carpeta
    try {
      carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-sa-'))
      let stickerBuf = await bajar(visual)
      let objetivo = tipoVisual === 'video'
        ? Math.min(Number(visual.media.seconds) || DURACION_MAXIMA, DURACION_MAXIMA)
        : DURACION_MAXIMA
      let sonidoFinal

      if (sonido) {
        const audioBruto = await bajar(sonido)
        const segundosAudio = await analizarAudio(carpeta, audioBruto, EXTENSION[mimetype(sonido)] || 'bin')
        objetivo = Math.min(segundosAudio, objetivo, DURACION_MAXIMA)
        sonidoFinal = await audioOpus(audioBruto, { duracion: objetivo })
      } else if (guardado) {
        const resuelto = await resolverAudioGuardado(guardado, objetivo)
        objetivo = resuelto.limite
        sonidoFinal = resuelto.sonidoFinal
      } else if (tipoVisual === 'video') {
        const archivoVideo = path.join(carpeta, `video.${EXTENSION[mimetype(visual)] || 'mp4'}`)
        await writeFile(archivoVideo, stickerBuf)
        const segundosVideo = await duracionDeMedia(archivoVideo)
        if (await tieneAudio(archivoVideo)) {
          objetivo = Math.min(segundosVideo || objetivo, objetivo, DURACION_MAXIMA)
          sonidoFinal = await audioOpus(stickerBuf, { duracion: objetivo })
        } else {
          const reserva = usuario ? audiosGuardados.get(usuario) : undefined
          if (!reserva || reserva.expira <= Date.now()) {
            throw new Error('Ese video no tiene pista de audio 🔇 Respondé primero a un audio con *sa* o probá con .ssin para un sticker sin sonido.')
          }
          if (reserva.enUso) {
            await m.react('❌')
            return await m.reply('Tu audio guardado ya se está usando en otro sticker.')
          }
          reserva.enUso = true
          guardado = reserva
          objetivo = Math.min(segundosVideo || objetivo, objetivo, DURACION_MAXIMA)
          const resuelto = await resolverAudioGuardado(guardado, objetivo)
          objetivo = resuelto.limite
          sonidoFinal = resuelto.sonidoFinal
        }
      } else {
        const audioBruto = await obtenerAudioSticker(embebido, recordado)
        const segundosAudio = await analizarAudio(carpeta, audioBruto)
        objetivo = Math.min(segundosAudio, objetivo, DURACION_MAXIMA)
        sonidoFinal = await audioOpus(audioBruto, { duracion: objetivo })
      }

      stickerBuf = await prepararStickerVisual(carpeta, visual, tipoVisual, stickerBuf, objetivo)

      if (packPedido) {
        stickerBuf = ponerExifWebp(stickerBuf, packPedido.slice(0, 60), (autorPedido || m.pushName || packPedido).slice(0, 60))
      }

      const duracionSticker = (await duracionDeWebp(stickerBuf)) || sonidoFinal.duracion
      await enviarSonoro(m.chat, { sticker: stickerBuf, audio: sonidoFinal.audio, seconds: duracionSticker, quoted: m.event })

      if (guardado && audiosGuardados.get(usuario) === guardado) audiosGuardados.delete(usuario)
      await m.react('✅')
      if (packPedido) {
        await m.reply(`🔊 *STICKER SONORO*\n✦ *Pack:* ${packPedido.slice(0, 60)}\n✦ *Autor:* ${(autorPedido || m.pushName || packPedido).slice(0, 60)}`)
      }
    } catch (error) {
      await m.react('❌')
      await m.reply(`⚠️ ${error?.message || 'No pude crear el sticker con audio.'}`)
    } finally {
      if (guardado) guardado.enUso = false
      if (carpeta) await rm(carpeta, { recursive: true, force: true }).catch(() => {})
    }
  }
}
