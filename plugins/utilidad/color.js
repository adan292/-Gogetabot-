// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

const aHex = (n) => n.toString(16).padStart(2, '0').toUpperCase()

const aHsl = (r, g, b) => {
  const [rn, gn, bn] = [r / 255, g / 255, b / 255]
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, Math.round(l * 100)]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === rn ? ((gn - bn) / d) % 6 : max === gn ? (bn - rn) / d + 2 : (rn - gn) / d + 4
  return [Math.round(((h * 60) + 360) % 360), Math.round(s * 100), Math.round(l * 100)]
}

export default {
  nombres: ['color', 'colour'],
  reaccion: '🎨',
  ...CAT,
  descripcion: 'convierte un color entre hex, RGB y HSL',
  uso: 'color #ff8800  ·  color 255 136 0',
  ejecutar: (m) => {
    let rgb = null
    const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(m.args[0] || '')
    if (hex && m.args.length === 1) {
      const h = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1]
      rgb = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
    } else if (m.args.length === 3 && m.args.every((x) => /^\d{1,3}$/.test(x) && Number(x) <= 255)) {
      rgb = m.args.map(Number)
    }
    if (!rgb) return m.reply('Uso: color #ff8800\n_También: color 255 136 0 (valores de 0 a 255)._')
    const [h, s, l] = aHsl(...rgb)
    return m.reply(`🎨 ${negrita(`#${rgb.map(aHex).join('')}`)}\nRGB: ${rgb.join(', ')}\nHSL: ${h}°, ${s}%, ${l}%`)
  }
}
