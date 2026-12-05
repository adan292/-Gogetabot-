// Zyrix Bot © Axelix09
import fs from 'node:fs'

const ARTE = [
  '███████╗██╗   ██╗██████╗ ██╗██╗  ██╗',
  '╚══███╔╝╚██╗ ██╔╝██╔══██╗██║╚██╗██╔╝',
  '  ███╔╝  ╚████╔╝ ██████╔╝██║ ╚███╔╝ ',
  ' ███╔╝    ╚██╔╝  ██╔══██╗██║ ██╔██╗ ',
  '███████╗   ██║   ██║  ██║██║██╔╝ ██╗',
  '╚══════╝   ╚═╝   ╚═╝  ╚═╝╚═╝╚═╝  ╚═╝'
]

const PALETA = [
  [255, 60, 120],
  [255, 120, 60],
  [255, 200, 60],
  [80, 220, 120],
  [60, 180, 255],
  [170, 100, 255]
]

const sinColor = () => Boolean(process.env.NO_COLOR)

const truecolor = () => /truecolor|24bit/i.test(process.env.COLORTERM || '')

const nivel256 = (r, g, b) =>
  16 + 36 * Math.round((r / 255) * 5) + 6 * Math.round((g / 255) * 5) + Math.round((b / 255) * 5)

const c = (codigo, texto) => (sinColor() ? texto : `\x1b[${codigo}m${texto}\x1b[0m`)

const rgb = (r, g, b, texto) =>
  sinColor()
    ? texto
    : truecolor()
      ? `\x1b[38;2;${r};${g};${b}m${texto}\x1b[0m`
      : `\x1b[38;5;${nivel256(r, g, b)}m${texto}\x1b[0m`

const colorEn = (t) => {
  const x = Math.min(Math.max(t, 0), 1) * (PALETA.length - 1)
  const i = Math.min(Math.floor(x), PALETA.length - 2)
  const f = x - i
  const [r1, g1, b1] = PALETA[i]
  const [r2, g2, b2] = PALETA[i + 1]
  return [
    Math.round(r1 + (r2 - r1) * f),
    Math.round(g1 + (g2 - g1) * f),
    Math.round(b1 + (b2 - b1) * f)
  ]
}

const arteColor = () => {
  const total = ARTE.join('').replace(/[^█╔╗╚╝║═]/g, '').length
  let n = 0
  return ARTE.map((linea) =>
    [...linea].map((ch) => {
      if (!/[█╔╗╚╝║═]/.test(ch)) return ch
      n += 1
      const [r, g, b] = colorEn(n / total)
      return rgb(r, g, b, ch)
    }).join('')
  )
}

const version = () => {
  try {
    return JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
  } catch {
    return '?'
  }
}

const punto = () => c(90, '  ·  ')

export const banner = ({ nombre, prefijos, duenos, mongo }) => {
  const piezas = [
    c(93, `⚡ ${prefijos.join(' ')}`),
    c(97, `${duenos.length} dueño${duenos.length === 1 ? '' : 's'}`),
    mongo ? c(96, '💾 MongoDB') : c(96, '💾 archivos locales'),
    c(92, `🟢 ${process.version}`),
    c(90, `v${version()}`)
  ]
  console.log([
    '',
    ...arteColor().map((l) => '  ' + l),
    '',
    '  ' + piezas.join(punto()),
    ''
  ].join('\n'))
}

export const ok = (texto) => console.log(`${c(92, '  ✔')} ${c(92, texto)}`)

export const aviso = (texto) => console.log(`${c(93, '  ⚠')} ${c(93, texto)}`)

export const error = (texto) => console.log(`${c(91, '  ✖')} ${c(91, texto)}`)

export const info = (texto) => console.log(`${c(96, '  ℹ')} ${c(96, texto)}`)

export const cmd = ({ comando, usuario, grupo }) =>
  console.log([
    c(90, '  ›'),
    c(96, comando),
    c(90, '·'),
    c(97, usuario),
    grupo ? `${c(90, '·')} ${c(93, grupo)}` : ''
  ].filter(Boolean).join(' '))
