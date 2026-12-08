// Zyrix Bot © Axelix09
import { sumar, dinero } from '../../src/economia.js'
import { objetivo, identidad } from '../../src/util.js'
import { arroba } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['darmonedas'],
  reaccion: '💰',
  ...OWNER,
  descripcion: 'da o quita monedas',
  uso: 'darmonedas @user 500',
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien || (!m.mentions?.length && !m.quoted && m.args.length < 2)) {
      return m.reply('Uso: darmonedas @user 500 (negativo para quitar)')
    }
    const argsMonto = !m.mentions?.length && !m.quoted ? m.args.slice(1) : m.args
    const bruto = argsMonto.find((a) => !a.startsWith('@'))
    const n = bruto && /^-?\d+$/.test(bruto) ? Number(bruto) : NaN
    if (!Number.isInteger(n) || n === 0) return m.reply('Uso: darmonedas @user 500 (negativo para quitar)')
    const total = sumar(identidad(sock, quien), n)
    return m.say(`💰 Saldo de ${arroba(quien)}: ${dinero(total)}`, { mentions: [quien] })
  }
}