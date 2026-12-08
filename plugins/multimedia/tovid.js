// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['tovid', 'mp4'],
  reaccion: '🎬',
  descripcion: 'convierte GIF/video a MP4 o anima una imagen por 4 segundos',
  uso: 'tovid (adjuntá o respondé el archivo)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'convertido.mp4')
    const args = esImagen(ctx)
      ? ['-loop', '1', '-i', origen, '-t', '4', '-vf', 'scale=720:720:force_original_aspect_ratio=decrease,pad=720:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p', '-an']
      : ['-i', origen, '-t', '20', '-vf', 'scale=720:720:force_original_aspect_ratio=decrease,pad=720:720:(ow-iw)/2:(oh-ih)/2,format=yuv420p', '-map', '0:v:0', '-map', '0:a:0?', '-c:a', 'aac', '-b:a', '96k']
    await ffmpeg([...args, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27', '-movflags', '+faststart', salida])
    return { path: salida, enviar: (buf) => sock.sendVideo(m.chat, buf, { ...adjunto(m), caption: '🎬 Convertido a MP4.' }) }
  })
}
