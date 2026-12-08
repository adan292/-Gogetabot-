// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { fuente, mimetype } from './_multimedia.js'

const opciones = (m) => ({ quoted: m.event })

export default {
  nombres: ['ver', 'view'],
  reaccion: '👁️',
  descripcion: 'muestra una imagen, video, audio o sticker temporal',
  uso: 'ver (respondé a una imagen, video, audio o sticker temporal)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const ctx = fuente(m)
    if (!ctx?.media) return m.reply('Respondé a una imagen, video, audio o sticker temporal para verlo.')

    let archivo
    try {
      archivo = await ctx.download()
    } catch (error) {
      return m.reply(`No pude recuperar el archivo temporal: ${error?.message || 'error de lectura'}`)
    }
    if (!archivo?.byteLength) return m.reply('El archivo temporal llegó vacío o ya no está disponible.')

    const tipo = ctx.media.type
    const mime = mimetype(ctx)
    const config = opciones(m)
    if (tipo === 'sticker') return sock.sendSticker(m.chat, archivo, config)
    if (tipo === 'image' || mime.startsWith('image/')) return sock.sendImage(m.chat, archivo, { ...config, caption: '🖼️ Imagen recuperada.' })
    if (tipo === 'video' || mime.startsWith('video/')) return sock.sendVideo(m.chat, archivo, { ...config, caption: '🎬 Video recuperado.' })
    if (tipo === 'audio' || mime.startsWith('audio/')) return sock.sendAudio(m.chat, archivo, { ...config, mimetype: mime || 'audio/mpeg', ptt: Boolean(ctx.media.ptt) })
    return sock.sendDocument(m.chat, archivo, { ...config, fileName: ctx.media.fileName || 'archivo', mimetype: mime || 'application/octet-stream' })
  }
}
