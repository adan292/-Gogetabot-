// Zyrix Bot © Axelix09
import path from 'node:path'
import { sock } from '../../src/contexto.js'
import { ejecutar, ffmpeg, mimetype, esVideo, esAudio, conArchivo, adjunto } from './_multimedia.js'

export default {
  nombres: ['toogg', 'ptt'],
  descripcion: 'convierte audio/video en una nota de voz OGG/Opus (máx. 20 s)',
  uso: 'toogg (adjuntá o respondé un audio/video)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, (ctx) => esVideo(ctx) || esAudio(ctx), async ({ origen, carpeta, m }) => {
    const salida = path.join(carpeta, 'nota.ogg')
    await ffmpeg(['-i', origen, '-map', '0:a:0', '-vn', '-t', '20', '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-ac', '1', '-ar', '48000', '-f', 'ogg', salida])
    return { path: salida, enviar: (buf) => sock.sendAudio(m.chat, buf, { ...adjunto(m), mimetype: 'audio/ogg; codecs=opus', ptt: true }) }
  })
}
