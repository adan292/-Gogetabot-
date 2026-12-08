// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { mimetype, MAX_ENTRADA, adjunto } from './_multimedia.js'
import { sonoroRecordado } from './_sonoro.js'

const esSticker = (ctx) => ctx?.media?.type === 'sticker' || mimetype(ctx) === 'image/webp'

export default {
  nombres: ['ssin', 'sinaudio', 'stickersinaudio', 'saoff'],
  reaccion: '🖼️',
  descripcion: 'manda de nuevo un sticker sin el sonido',
  uso: 'ssin (respondé a un sticker con sonido)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const citado = m.getQuoted?.()
    const ctx = esSticker(m) ? m : esSticker(citado) ? citado : null
    if (!ctx) {
      return m.reply('Respondé a un sticker para mandarlo limpio, sin el sonido 🔇')
    }

    await m.react('⏳')
    try {
      const datos = await ctx.download()
      if (!datos?.byteLength) throw new Error('No pude descargar ese sticker.')
      if (datos.byteLength > MAX_ENTRADA) throw new Error('El sticker supera el límite de 20 MB.')

      const teniaAudio = Boolean(ctx.message?.stickerMessage?.audioMessage)
        || Boolean(sonoroRecordado(ctx.key?.id, ctx.message?.stickerMessage))

      await sock.sendSticker(m.chat, Buffer.from(datos), adjunto(m))
      await m.react(teniaAudio ? '🔇' : '✅')
      if (teniaAudio) await m.reply('🔇 Audio eliminado, el sticker quedó mudo.')
    } catch (error) {
      await m.react('❌')
      await m.reply(`⚠️ ${error?.message || 'No pude procesar ese sticker.'}`)
    }
  }
}
