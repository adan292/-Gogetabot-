// Zyrix Bot © Axelix09
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile, readFile, rm } from 'node:fs/promises'
import { sock } from '../../src/contexto.js'
import { luxBin } from '../../src/scrapers/_lux.js'
import { ffmpeg } from './_multimedia.js'

const TEMAS = ['green', 'white', 'black', 'pink', 'blue', 'red', 'yellow', 'purple', 'orange', 'gray']

export default {
  nombres: ['brat'],
  reaccion: '🎨',
  categoria: 'multimedia',
  descripcion: 'sticker estilo brat con tu texto (opcional: brat rojo <texto>)',
  uso: 'brat [color] <texto>',
  espera: 15,
  ejecutar: async (m) => {
    const entrada = (m.argText || m.getQuoted?.()?.text || '').trim()
    if (!entrada) return m.reply('Uso: brat mi texto  ·  brat rosa mi texto')
    const [primera, ...resto] = entrada.split(/\s+/)
    const tema = TEMAS.find((t) => t === primera.toLowerCase() || ({ rojo: 'red', rosa: 'pink', azul: 'blue', negro: 'black', blanco: 'white', verde: 'green', amarillo: 'yellow', morado: 'purple', naranja: 'orange', gris: 'gray' })[primera.toLowerCase()])
    const texto = tema ? resto.join(' ').trim() : entrada
    if (!texto) return m.reply(`Falta el texto: brat ${tema ? `${primera} ` : ''}<texto>`)
    if (texto.length > 100) return m.reply('Muy largo, máximo 100 caracteres.')
    await m.react('⏳').catch(() => {})
    const png = await luxBin('/api/tools/brat', { text: texto, theme: tema || 'green' }).catch((e) => {
      m.reply(`No pude generar el sticker. ${e.message}`.slice(0, 200))
      return null
    })
    if (!png) { await m.react('❌').catch(() => {}); return }
    const carpeta = join(tmpdir(), 'zyrix-media')
    const origen = join(carpeta, `${randomUUID()}.png`)
    const salida = join(carpeta, `${randomUUID()}.webp`)
    try {
      await mkdir(carpeta, { recursive: true })
      await writeFile(origen, png)
      try {
        await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', 'scale=512:512:force_original_aspect_ratio=decrease', '-an', '-c:v', 'libwebp', '-quality', '80', salida])
        await sock.sendSticker(m.chat, await readFile(salida), { quoted: m.event })
      } catch {
        await sock.sendImage(m.chat, png, { quoted: m.event })
      }
      await m.react('✅').catch(() => {})
    } finally {
      await rm(origen, { force: true }).catch(() => {})
      await rm(salida, { force: true }).catch(() => {})
    }
  }
}
