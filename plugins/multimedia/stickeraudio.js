import path from 'node:path'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esAudio, mimetype, EXTENSION, MAX_ENTRADA, MAX_SALIDA } from './_multimedia.js'

const esSticker = (ctx) => ctx?.media?.type === 'sticker' || mimetype(ctx) === 'image/webp'

const bajar = async (ctx) => {
  const datos = await ctx.download()
  if (!datos?.byteLength) throw new Error('No pude descargar ese archivo.')
  if (datos.byteLength > MAX_ENTRADA) throw new Error('El archivo supera el límite de 20 MB.')
  return datos
}

export default {
  nombres: ['stickeraudio', 'stickersonido', 'sa'],
  descripcion: 'combina un sticker con un sonido: el sticker suena al abrirlo',
  uso: 'stickeraudio (respondé a un sticker con audio adjunto, o al revés)',
  categoria: 'multimedia',
  ejecutar: async (m) => {
    const citado = m.getQuoted?.()
    const audio = esAudio(m) ? m : esAudio(citado) ? citado : null
    const sticker = esSticker(m) ? m : esSticker(citado) ? citado : null
    if (!audio || !sticker || audio === sticker) {
      return m.reply(`Respondé a un sticker con un audio adjunto (o al revés) y los combino: el sticker va a sonar al abrirlo.`)
    }
    let carpeta
    try {
      carpeta = await mkdtemp(path.join(tmpdir(), 'zyrix-sa-'))
      const stickerBuf = await bajar(sticker)
      const audioBuf = await bajar(audio)
      const entrada = path.join(carpeta, `audio.${EXTENSION[mimetype(audio)] || 'bin'}`)
      await writeFile(entrada, audioBuf)
      const salida = path.join(carpeta, 'sonido.ogg')
      await ffmpeg(['-i', entrada, '-map', '0:a:0', '-vn', '-t', '30', '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', '-ac', '1', '-ar', '48000', '-f', 'ogg', salida])
      const sonido = await readFile(salida)
      if (!sonido.length) throw new Error('La conversión no generó audio.')
      if (sonido.length > MAX_SALIDA) throw new Error('El audio convertido supera 9 MB. Probá con uno más corto.')
      await sock.sendAudioSticker(m.chat, { sticker: stickerBuf, audio: sonido, quoted: m.event })
    } catch (error) {
      await m.reply(`⚠️ ${error?.message || 'No pude crear el sticker con audio.'}`)
    } finally {
      await rm(carpeta, { recursive: true, force: true }).catch(() => {})
    }
  }
}
