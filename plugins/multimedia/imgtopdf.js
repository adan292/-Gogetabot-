// Zyrix Bot © Axelix09
import path from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { sock } from '../../src/contexto.js'
import { ffmpeg, esImagen, conArchivo, adjunto } from './_multimedia.js'

const esJpeg = (bytes) => bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8

const dimensiones = (jpeg) => {
  if (!esJpeg(jpeg)) return null
  let i = 2
  while (i + 9 < jpeg.length) {
    if (jpeg[i] !== 0xff) return null
    const marca = jpeg[i + 1]
    if (marca === 0xff) {
      i++
      continue
    }
    if (marca >= 0xc0 && marca <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marca)) {
      const ancho = jpeg.readUInt16BE(i + 7)
      const alto = jpeg.readUInt16BE(i + 5)
      return ancho > 0 && alto > 0 && ancho < 100000 && alto < 100000 ? { ancho, alto } : null
    }
    if (marca === 0x01 || (marca >= 0xd0 && marca <= 0xd9)) {
      i += 2
      continue
    }
    i += 2 + jpeg.readUInt16BE(i + 2)
  }
  return null
}

export const pdfDe = (jpeg) => {
  const { ancho: w, alto: h } = dimensiones(jpeg) || {}
  if (!w || !h) throw new Error('No pude leer las dimensiones de la imagen.')
  const trozos = []
  let offset = 0
  const offsets = []
  const empujar = (parte) => {
    const b = Buffer.isBuffer(parte) ? parte : Buffer.from(parte, 'latin1')
    trozos.push(b)
    offset += b.length
  }
  const objeto = (n, cuerpo) => {
    offsets[n] = offset
    empujar(`${n} 0 obj\n${cuerpo}\nendobj\n`)
  }
  const contenido = Buffer.from(`q ${w} 0 0 ${h} 0 0 cm /Im0 Do Q`, 'latin1')
  empujar('%PDF-1.4\n')
  objeto(1, '<< /Type /Catalog /Pages 2 0 R >>')
  objeto(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
  objeto(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`)
  offsets[4] = offset
  empujar(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`)
  empujar(jpeg)
  empujar('\nendstream\nendobj\n')
  objeto(5, `<< /Length ${contenido.length} >>\nstream\n${contenido.toString('latin1')}\nendstream`)
  const inicioXref = offset
  empujar('xref\n0 6\n0000000000 65535 f \n')
  for (let n = 1; n <= 5; n++) empujar(`${String(offsets[n]).padStart(10, '0')} 00000 n \n`)
  empujar(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`)
  return Buffer.concat(trozos)
}

export default {
  nombres: ['pdf', 'imgtopdf', 'topdf'],
  reaccion: '📄',
  descripcion: 'convierte una imagen a PDF',
  uso: 'pdf (adjuntá o respondé una imagen)',
  categoria: 'multimedia',
  ejecutar: (m) => conArchivo(m, esImagen, async ({ origen, carpeta, m }) => {
    const bytes = await readFile(origen)
    let fuente = origen
    if (!esJpeg(bytes) || !dimensiones(bytes)) {
      fuente = path.join(carpeta, 'salida.jpg')
      await ffmpeg(['-i', origen, '-frames:v', '1', '-q:v', '2', fuente])
    }
    const salida = path.join(carpeta, 'zyrix.pdf')
    await writeFile(salida, pdfDe(await readFile(fuente)))
    return { path: salida, enviar: (buf) => sock.sendDocument(m.chat, buf, { ...adjunto(m), fileName: 'zyrix.pdf', mimetype: 'application/pdf', caption: '📄 Imagen convertida a PDF.' }) }
  })
}
