// Zyrix Bot © Axelix09
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { sock, cfg } from '../../src/contexto.js'
import { ffmpeg, mimetype, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'
import {
  DURACION_MAXIMA, duracionDeWebp, esWebp, esWebpAnimado,
  audioOpus, enviarSonoro, ponerExifWebp, sonoroRecordado
} from './_sonoro.js'

export default {
  nombres: ['wm', 'take'],
  reaccion: '✍️',
  descripcion: 'cambia el pack y autor de un sticker (o crea uno con marca)',
  uso: 'wm Pack | Autor (respondé a un sticker, imagen o video)',
  categoria: 'multimedia',
  ejecutar: (m) => {
    const bruto = (m.argText || '').trim()
    const defecto = cfg.nombre || 'Zyrix Bot'
    const [p, a] = bruto.split('|').map((s) => s.trim())
    const packname = (p || defecto).slice(0, 60)
    const author = (a || (p ? (m.pushName || defecto) : defecto)).slice(0, 60)

    return conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
      const salida = path.join(carpeta, 'sticker.webp')
      const esSticker = ctx.media.type === 'sticker' || mimetype(ctx) === 'image/webp'
      let webp = esSticker ? await readFile(origen) : null
      if (!webp || !esWebp(webp)) {
        if (esVideo(ctx)) {
          await ffmpeg(['-i', origen, '-t', '12', '-an', '-vf', 'fps=12,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '65', salida])
        } else {
          await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-an', '-c:v', 'libwebp', '-quality', '78', salida])
        }
        webp = await readFile(salida)
      }

      let sonido = null
      let segundos = null
      if (esWebpAnimado(webp)) {
        const embebido = ctx.message?.stickerMessage?.audioMessage || null
        const recordado = sonoroRecordado(ctx.key?.id, ctx.message?.stickerMessage)
        if (embebido || recordado?.audioMessage) {
          let bruto = null
          if (embebido) {
            try {
              bruto = Buffer.from(await sock.downloadMedia({ audioMessage: embebido }))
            } catch {}
          }
          if (!bruto?.length && recordado?.audio?.length) bruto = recordado.audio
          if (bruto?.length) {
            segundos = (await duracionDeWebp(webp))
              || Number(embebido?.seconds)
              || recordado?.audioMessage?.seconds
              || DURACION_MAXIMA
            sonido = await audioOpus(bruto, { duracion: segundos })
          }
        }
      }

      await writeFile(salida, ponerExifWebp(webp, packname, author))
      return {
        path: salida,
        enviar: async (buf) => {
          if (sonido) {
            try {
              return await enviarSonoro(m.chat, {
                sticker: buf,
                audio: sonido.audio,
                seconds: segundos || sonido.duracion,
                quoted: m.event
              })
            } catch {}
          }
          return sock.sendSticker(m.chat, buf, adjunto(m))
        }
      }
    })
  }
}