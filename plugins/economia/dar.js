// Zyrix Bot © Axelix09
import { dinero, saldo, sumar, cobrar } from '../../src/economia.js'
import { arroba } from '../../src/ui.js'
import { identidad, objetivo, cantidad, mismo } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { CAT, yo, titulo, ticket } from './_economia.js'

export default {
  nombres: ['dar', 'transferir', 'pay'],
  reaccion: '💸',
  ...CAT,
  descripcion: 'regala monedas',
  uso: 'dar @user 100',
  espera: 5,
  ejecutar: (m) => {
    const quien = objetivo(m)
    if (!quien) return m.reply('Uso: dar @user 100 (o respondé a su mensaje)')
    if (mismo(sock, quien, m.sender)) return m.reply('No podés darte a vos mismo 😅')
    if (!m.mentions?.length && !m.quoted && m.args.length < 2) {
      return m.reply('Uso: dar @user 100 (o respondé a su mensaje)')
    }
    const id = yo(m)
    const tengo = saldo(id)
    const argsMonto = !m.mentions?.length && !m.quoted ? m.args.slice(1) : m.args
    const bruto = argsMonto.find((a) => !a.startsWith('@'))
    const n = cantidad(bruto, tengo)
    if (!n) return m.reply('Uso: dar @user 100')
    if (!cobrar(id, n)) return m.reply(`No te alcanza. Tenés ${dinero(tengo)}.`)
    const impuesto = Math.floor(n * 0.05)
    sumar(identidad(sock, quien), n - impuesto)
    return m.say(ticket(titulo('💸', 'TRANSFERENCIA', 'enviada'), [`Para ▸ ${arroba(quien)}`, `Monto ▸ ▼ ${dinero(n)}`, ...(impuesto ? [`Impuesto 5% ▸ ${dinero(impuesto)}`] : []), `Tu saldo ▸ ${dinero(saldo(id))}`]), { mentions: [quien] })
  }
}