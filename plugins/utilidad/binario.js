// Zyrix Bot © Axelix09
import { CAT } from './_codigos.js'

const aBinario = (t) => [...Buffer.from(t)].map((b) => b.toString(2).padStart(8, '0')).join(' ')

const deBinario = (t) => {
  const bytes = t.trim().split(/\s+/)
  if (bytes.some((b) => b.length !== 8)) return null
  return Buffer.from(bytes.map((b) => parseInt(b, 2))).toString('utf8')
}

export default {
  nombres: ['binario', 'bin'],
  reaccion: '🔢',
  ...CAT,
  descripcion: 'texto a binario y binario a texto',
  uso: 'binario texto',
  ejecutar: (m) => {
    const t = m.argText || m.getQuoted?.()?.text
    if (!t) return m.reply('Uso: binario hola\n_Si le pasás bytes de 8 bits, los pasa a texto._')
    if (t.length > 200) return m.reply('Es muy largo, máximo 200 caracteres.')
    if (/^[01\s]+$/.test(t) && /[01]{8}/.test(t)) {
      const r = deBinario(t)
      return m.reply(r === null ? 'Cada grupo tiene que ser de 8 bits (ej: 01101000).' : `🔢 ${r}`)
    }
    return m.reply(`🔢 ${aBinario(t)}`)
  }
}
