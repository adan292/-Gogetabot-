// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['toimg', 'aimg', 'imagen'],
  reaccion: '🖼️',
  descripcion: 'convierte una imagen o extrae el primer cuadro de un video/sticker a PNG',
  uso: 'toimg (adjuntá o respondé al archivo)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'convertida.png')
    await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', 'scale=1600:1600:force_original_aspect_ratio=decrease', '-f', 'image2', salida])
    return { path: salida, enviar: (buf) => sock.sendImage(m.chat, buf, { ...adjunto(m), caption: '🖼️ Convertido a PNG.' }) }
  })
}
