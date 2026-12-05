// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ejecutar, ffmpeg, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['sticker', 'stiker', 's'],
  descripcion: 'crea un sticker WebP desde una imagen o video (máx. 12 s)',
  uso: 'sticker (adjuntá o respondé una imagen/video)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'sticker.webp')
    if (esVideo(ctx)) {
      await ffmpeg(['-i', origen, '-t', '12', '-an', '-vf', 'fps=12,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '65', salida])
    } else {
      await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-an', '-c:v', 'libwebp', '-quality', '78', salida])
    }
    return { path: salida, enviar: (buf) => sock.sendSticker(m.chat, buf, adjunto(m)) }
  })
}
