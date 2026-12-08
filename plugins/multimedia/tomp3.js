// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esVideo, esAudio, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['tomp3', 'mp3', 'audio'],
  reaccion: '🎵',
  descripcion: 'extrae el audio completo de un video o audio a MP3',
  uso: 'tomp3 (adjuntá o respondé un video/audio)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esVideo(ctx) || esAudio(ctx), async ({ origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'audio.mp3')
    await ffmpeg(['-i', origen, '-map', '0:a:0', '-vn', '-codec:a', 'libmp3lame', '-q:a', '4', salida])
    return { path: salida, enviar: (buf) => sock.sendAudio(m.chat, buf, { ...adjunto(m), mimetype: 'audio/mpeg' }) }
  })
}
