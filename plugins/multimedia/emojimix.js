// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { adjunto } from './_multimedia.js'

const FECHAS = [
  '20250701', '20250506', '20250311', '20250128', '20241211', '20241029', '20240917',
  '20240809', '20240624', '20240516', '20240328', '20240220', '20240115', '20231206',
  '20231024', '20230921', '20230814', '20230627', '20230524', '20230418', '20230303',
  '20230126', '20221121', '20221012', '20220815', '20220629', '20220419', '20220224',
  '20220126', '20211116', '20210831', '20210521', '20210218', '20201001'
]

const cache = new Map()

const codigoDe = (emoji) => {
  const puntos = [...emoji].map((c) => c.codePointAt(0).toString(16))
  return [...new Set([puntos.join('_'), puntos.filter((c) => c !== 'fe0f').join('_')])].map((c) => `u${c}`)
}

const urlDe = (fecha, a, b) => `https://www.gstatic.com/android/keyboard/emojikitchen/${fecha}/${a}/${a}_${b}.png`

const libre = async (url) => {
  try {
    return (await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(10000) })).ok
  } catch {
    return false
  }
}

export const buscar = async (x, y) => {
  const cacheado = cache.get(`${x}|${y}`)
  if (cacheado !== undefined) return cacheado
  let hallada = null
  for (const [a, b] of [[x, y], [y, x]]) {
    if (hallada) break
    for (const fecha of FECHAS) {
      if (hallada) break
      for (const ea of a) {
        if (hallada) break
        for (const eb of b) {
          const url = urlDe(fecha, ea, eb)
          if (await libre(url)) {
            hallada = url
            break
          }
        }
      }
    }
  }
  cache.set(`${x}|${y}`, hallada)
  if (cache.size > 300) cache.clear()
  return hallada
}

export default {
  nombres: ['emojimix', 'mixemoji'],
  reaccion: '🧩',
  descripcion: 'mezcla dos emojis en uno nuevo',
  uso: 'emojimix 😂😭',
  categoria: 'multimedia',
  espera: 8,
  ejecutar: async (m) => {
    const emojis = (m.argText || '').trim().split(/\s+/).filter(Boolean)
    if (emojis.length !== 2) return m.reply('Uso: emojimix 😂😭 (dos emojis separados por un espacio)')
    const url = await buscar(...emojis.map(codigoDe))
    if (!url) return m.reply('Esa combinación no existe. Probá con otros emojis.')
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000) })
      if (!r.ok) throw new Error(String(r.status))
      const buffer = Buffer.from(await r.arrayBuffer())
      return sock.sendSticker(m.chat, buffer, adjunto(m))
    } catch {
      return m.reply('No pude bajar el emoji mezclado, probá de nuevo.')
    }
  }
}
