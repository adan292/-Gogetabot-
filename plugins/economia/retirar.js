// Zyrix Bot © Axelix09
import { saldo, banco, mover, dinero } from '../../src/economia.js'
import { cantidad } from '../../src/util.js'
import { chica } from '../../src/ui.js'
import { CAT, yo, libro, titulo, num } from './_economia.js'

export default {
  nombres: ['retirar', 'ret'],
  reaccion: '🏧',
  ...CAT,
  descripcion: 'saca monedas del banco',
  uso: 'retirar 100|todo',
  ejecutar: (m) => {
    const id = yo(m)
    const n = cantidad(m.args[0], banco(id))
    if (!n) return m.reply(`Uso: retirar 100\n_${chica('Podés usar "todo" o "mitad".')}_`)
    const manoAntes = saldo(id)
    const bancoAntes = banco(id)
    if (!mover(id, -n)) return m.reply(`${chica('No tenés tanto en el banco. Hay')} ${dinero(banco(id))}.`)
    return m.reply(libro(titulo('💵', 'RETIRO', `-${num(n)} del banco`), [['EN BANCO', `${num(bancoAntes)} > ${num(banco(id))}`], ['EN MANO', `${num(manoAntes)} > ${num(saldo(id))}`]]))
  }
}