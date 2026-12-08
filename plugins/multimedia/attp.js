// Zyrix Bot © Axelix09
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { sock } from '../../src/contexto.js'
import { luxBin } from '../../src/scrapers/_lux.js'
import { ffmpeg } from './_multimedia.js'

export default {
  nombres: ['attp'],
  reaccion: '🖌️',
  categoria: 'multimedia',
  descripcion: 'tu texto animado como sticker',
  uso: 'attp <texto>',
  espera: 20,
  ejecutar: async (m) => {
    const texto = (m.argText || m.getQuoted?.()?.text || '').trim()
    if (!texto) return m.reply('Uso: attp hola mundo')
    if (texto.length > 120) return m.reply('Muy largo, máximo 120 caracteres.')
    await m.react('⏳').catch(() => {})
    const gif = await luxBin('/api/tools/attp', { text: texto }).catch((e) => {
      m.reply(`No pude generar el sticker. ${e.message}`.slice(0, 200))
      return null
    })
    if (!gif) { await m.react('❌').catch(() => {}); return }
    const carpeta = join(tmpdir(), 'zyrix-media')
    const entrada = join(carpeta, `${randomUUID()}.gif`)
    const salida = join(carpeta, `${randomUUID()}.webp`)
    try {
      await mkdir(carpeta, { recursive: true })
      await writeFile(entrada, gif)
      try {
        await ffmpeg(['-i', entrada, '-an', '-vf', 'fps=15,scale=512:-2:flags=lanczos', '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '70', salida])
        const sticker = await readFile(salida)
        await sock.sendSticker(m.chat, sticker, { quoted: m.event })
      } catch {
        await sock.sendImage(m.chat, gif, { caption: `⚡ ${texto}`, quoted: m.event })
      }
      await m.react('✅').catch(() => {})
    } finally {
      await rm(entrada, { force: true }).catch(() => {})
      await rm(salida, { force: true }).catch(() => {})
    }
  }
}
