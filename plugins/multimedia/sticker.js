// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

const enteroDe = (args, bandera, tope, porDefecto) => {
  const i = args.indexOf(bandera)
  const valor = i >= 0 ? Math.round(Number(args[i + 1])) : NaN
  return Number.isFinite(valor) ? Math.min(Math.max(valor, 1), tope) : porDefecto
}

export const opcionesDe = (m) => {
  const args = m.args || []
  return {
    recorte: args.includes('-c'),
    calidad: enteroDe(args, '-q', 100, 0),
    segundos: enteroDe(args, '-t', 12, 12)
  }
}

const filtro = (recorte) => (recorte
  ? 'scale=512:512:force_original_aspect_ratio=increase,crop=512:512'
  : 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000')

export default {
  nombres: ['sticker', 'stiker', 's'],
  reaccion: '🖼️',
  descripcion: 'crea un sticker WebP desde una imagen o video (-c recorta al cuadrado, -q calidad, -t segundos)',
  uso: 'sticker [-c] [-q 1-100] [-t segundos] (adjuntá o respondé una imagen/video)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
    const { recorte, calidad, segundos } = opcionesDe(m)
    const salida = path.join(carpeta, 'sticker.webp')
    if (esVideo(ctx)) {
      await ffmpeg(['-i', origen, '-t', String(segundos), '-an', '-vf', `fps=12,${filtro(recorte)},format=yuva420p`, '-loop', '0', '-c:v', 'libwebp_anim', '-quality', String(calidad || 65), salida])
    } else {
      await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', `${filtro(recorte)},format=yuva420p`, '-an', '-c:v', 'libwebp', '-quality', String(calidad || 78), salida])
    }
    return { path: salida, enviar: (buf) => sock.sendSticker(m.chat, buf, adjunto(m)) }
  })
}
