// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ejecutar, ffmpeg, mimetype, esVideo, esAudio, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['tomp3', 'mp3'],
  descripcion: 'extrae o convierte el audio de un video a MP3 (máx. 20 s)',
  uso: 'tomp3 (adjuntá o respondé un video/audio)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esVideo(ctx) || esAudio(ctx), async ({ origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'audio.mp3')
    await ffmpeg(['-i', origen, '-map', '0:a:0', '-vn', '-t', '20', '-codec:a', 'libmp3lame', '-q:a', '4', salida])
    return { path: salida, enviar: (buf) => sock.sendAudio(m.chat, buf, { ...adjunto(m), mimetype: 'audio/mpeg' }) }
  })
}
