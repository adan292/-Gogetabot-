// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { MAX_SALIDA, ffmpeg, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['togif', 'gif'],
  reaccion: '🎞️',
  descripcion: 'convierte un video corto o una imagen a GIF',
  uso: 'togif (adjuntá o respondé al archivo)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'convertido.gif')
    const input = esImagen(ctx) ? ['-loop', '1', '-t', '3', '-i', origen] : ['-i', origen, '-t', '12']
    await ffmpeg([...input, '-vf', 'fps=12,scale=480:-2:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=3', '-loop', '0', '-fs', String(MAX_SALIDA), salida])
    return { path: salida, enviar: (buf) => sock.sendVideo(m.chat, buf, { ...adjunto(m), gif: true, caption: '🎞️ Convertido a GIF.' }) }
  })
}
