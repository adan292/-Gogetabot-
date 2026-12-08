// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { mimetype, adjunto } from './_multimedia.js'
import { sonoroRecordado } from './_sonoro.js'

const esSticker = (ctx) => ctx?.media?.type === 'sticker' || mimetype(ctx) === 'image/webp'

export default {
  nombres: ['saa', 'saaudio', 'extraersa'],
  reaccion: '🎵',
  descripcion: 'extrae el audio de un sticker con sonido y lo manda como nota de voz',
  uso: 'saa (respondé a un sticker con sonido)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const citado = m.getQuoted?.()
    const ctx = esSticker(m) ? m : esSticker(citado) ? citado : null
    if (!ctx) {
      return m.reply('Respondé a un sticker con sonido para extraer su audio 🎧 Los stickers normales no tienen audio adentro.')
    }

    const embebido = ctx.message?.stickerMessage?.audioMessage || null
    const recordado = sonoroRecordado(ctx.key?.id, ctx.message?.stickerMessage)
    if (!embebido && !recordado?.audioMessage) {
      return m.reply('Ese sticker no tiene audio adentro 🔇 Probá con uno mandado con *sa* o *wm*.')
    }

    await m.react('⏳')
    try {
      let audio = null
      if (embebido) {
        try {
          audio = Buffer.from(await sock.downloadMedia({ audioMessage: embebido }))
        } catch {}
      }
      if (!audio?.length && recordado?.audio?.length) audio = recordado.audio
      if (!audio?.length) throw new Error('No pude bajar el audio de ese sticker.')

      await sock.sendAudio(m.chat, audio, {
        ...adjunto(m),
        mimetype: 'audio/ogg; codecs=opus',
        ptt: true,
        seconds: Number(embebido?.seconds) || recordado?.seconds || undefined
      })
      await m.react('✅')
    } catch (error) {
      await m.react('❌')
      await m.reply(`⚠️ ${error?.message || 'No pude extraer el audio de ese sticker.'}`)
    }
  }
}
