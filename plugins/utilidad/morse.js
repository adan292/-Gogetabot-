// Zyrix Bot © Axelix09
import { normalizar } from '../../src/util.js'
import { g } from '../../src/contexto.js'
import { CAT } from './_codigos.js'

const MORSE = {
  a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--',
  n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..',
  0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.'
}

const DESDE_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]))

const aMorse = (t) =>
  normalizar(t).split(/\s+/).filter(Boolean).map((p) => [...p].map((c) => MORSE[c]).filter(Boolean).join(' ')).filter(Boolean).join(' / ')

const deMorse = (t) =>
  t.trim().split(/\s*\/\s*|\s{3,}/).map((p) => p.split(/\s+/).map((c) => DESDE_MORSE[c] ?? '?').join('')).join(' ')

export default {
  nombres: ['morse'],
  ...CAT,
  descripcion: 'texto a morse y morse a texto',
  uso: 'morse texto',
  ejecutar: (m) => {
    const t = m.argText || m.getQuoted?.()?.text
    if (!t) return m.reply('Uso: morse hola mundo\n_Si le pasás código morse, lo traduce a texto (palabras separadas con /)._')
    const esMorse = /^[.\-/\s]+$/.test(t)
    const r = esMorse ? deMorse(t) : aMorse(t)
    return m.reply(r ? `📡 ${r}` : 'No pude traducir eso 🤔')
  }
}
