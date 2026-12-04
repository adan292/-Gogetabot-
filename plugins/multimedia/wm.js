import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { sock, cfg } from '../../src/contexto.js'
import { ffmpeg, mimetype, esVideo, esImagen, conArchivo, adjunto } from './_multimedia.js'

const crearExif = (packname, author) => {
  const json = Buffer.from(JSON.stringify({
    'sticker-pack-id': 'Gogeta-bot',
    'sticker-pack-name': packname,
    'sticker-pack-publisher': author,
    emojis: ['✨']
  }), 'utf8')
  const cabecera = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00, 0x00, 0x00
  ])
  cabecera.writeUInt32LE(json.length, 14)
  return Buffer.concat([cabecera, json])
}

const esWebp = (buf) =>
  buf.length >= 12 &&
  buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
  buf.subarray(8, 12).toString('ascii') === 'WEBP'

const medidasWebp = (chunks) => {
  let width = 512
  let height = 512
  let alpha = chunks.some((c) => c.fourcc === 'ALPH')
  const vp8 = chunks.find((c) => c.fourcc === 'VP8 ')?.data
  if (vp8 && vp8.length >= 10 && vp8[3] === 0x9d && vp8[4] === 0x01 && vp8[5] === 0x2a) {
    width = (vp8.readUInt16LE(6) & 0x3fff) || 512
    height = (vp8.readUInt16LE(8) & 0x3fff) || 512
  }
  const vp8l = chunks.find((c) => c.fourcc === 'VP8L')?.data
  if (vp8l && vp8l.length >= 5 && vp8l[0] === 0x2f) {
    const bits = vp8l.readUInt32LE(1)
    width = (bits & 0x3fff) + 1
    height = ((bits >> 14) & 0x3fff) + 1
    if ((bits >> 28) & 1) alpha = true
  }
  return { width, height, alpha }
}

const ponerExifWebp = (webp, packname, author) => {
  if (!esWebp(webp)) throw new Error('El sticker no tiene un formato WebP válido.')
  const chunks = []
  for (let pos = 12; pos + 8 <= webp.length;) {
    const fourcc = webp.subarray(pos, pos + 4).toString('ascii')
    const size = webp.readUInt32LE(pos + 4)
    const fin = Math.min(pos + 8 + size, webp.length)
    if (fourcc !== 'EXIF') chunks.push({ fourcc, data: Buffer.from(webp.subarray(pos + 8, fin)) })
    pos += 8 + size + (size & 1)
  }

  if (chunks[0]?.fourcc === 'VP8X' && chunks[0].data.length >= 10) {
    chunks[0].data[0] |= 0x08
  } else {
    const { width, height, alpha } = medidasWebp(chunks)
    const vp8x = Buffer.alloc(10)
    vp8x[0] = 0x08 | (alpha ? 0x10 : 0)
    vp8x.writeUIntLE(width - 1, 4, 3)
    vp8x.writeUIntLE(height - 1, 7, 3)
    chunks.unshift({ fourcc: 'VP8X', data: vp8x })
  }

  chunks.push({ fourcc: 'EXIF', data: crearExif(packname, author) })

  const partes = []
  let total = 4
  for (const { fourcc, data } of chunks) {
    const head = Buffer.alloc(8)
    head.write(fourcc, 0, 4, 'ascii')
    head.writeUInt32LE(data.length, 4)
    partes.push(head, data)
    total += 8 + data.length
    if (data.length & 1) {
      partes.push(Buffer.from([0]))
      total++
    }
  }

  const riff = Buffer.alloc(12)
  riff.write('RIFF', 0, 4, 'ascii')
  riff.writeUInt32LE(total, 4)
  riff.write('WEBP', 8, 4, 'ascii')
  return Buffer.concat([riff, ...partes])
}

export default {
  nombres: ['wm', 'take'],
  descripcion: 'cambia el pack y autor de un sticker (o crea uno con marca)',
  uso: 'wm Pack | Autor (respondé a un sticker, imagen o video)',
  categoria: 'multimedia',
  ejecutar: (m) => {
    const bruto = (m.argText || '').trim()
    const defecto = cfg.nombre || 'Zyrix Bot'
    const [p, a] = bruto.split('|').map((s) => s.trim())
    const packname = (p || defecto).slice(0, 60)
    const author = (a || (p ? (m.pushName || defecto) : defecto)).slice(0, 60)

    return conArchivo(m, (ctx) => esImagen(ctx) || esVideo(ctx), async ({ ctx, origen, carpeta, m }) => {
      const salida = path.join(carpeta, 'sticker.webp')
      const esSticker = ctx.media.type === 'sticker' || mimetype(ctx) === 'image/webp'
      let webp = esSticker ? await readFile(origen) : null
      if (!webp || !esWebp(webp)) {
        if (esVideo(ctx)) {
          await ffmpeg(['-i', origen, '-t', '6', '-an', '-vf', 'fps=12,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-loop', '0', '-c:v', 'libwebp_anim', '-quality', '65', salida])
        } else {
          await ffmpeg(['-i', origen, '-frames:v', '1', '-vf', 'scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=0x00000000,format=yuva420p', '-an', '-c:v', 'libwebp', '-quality', '78', salida])
        }
        webp = await readFile(salida)
      }
      await writeFile(salida, ponerExifWebp(webp, packname, author))
      return { path: salida, enviar: (buf) => sock.sendSticker(m.chat, buf, adjunto(m)) }
    })
  }
}