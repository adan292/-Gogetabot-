// Zyrix Bot © Axelix09
import { saldo, banco, cobrar, extenderBanco, dinero, COSTO_BANCO_HORA } from '../../src/economia.js'
import { duracion, chica } from '../../src/ui.js'
import { CAT, yo, titulo, ticket } from './_economia.js'

const MAX_HORAS = 168

export default {
  nombres: ['renovar', 'extender'],
  reaccion: '🔄',
  ...CAT,
  descripcion: 'extiende el tiempo de protección de tu banco',
  uso: 'renovar [horas]',
  ejecutar: (m) => {
    const id = yo(m)
    if (banco(id) <= 0) return m.reply(chica('No tenés monedas en el banco para proteger. Usá depositar primero.'))
    const horas = m.args[0] ? Number(m.args[0]) : 1
    if (!Number.isInteger(horas) || horas < 1 || horas > MAX_HORAS) {
      return m.reply(chica(`Las horas deben ser un entero entre 1 y ${MAX_HORAS}.`))
    }
    const costo = horas * COSTO_BANCO_HORA
    if (!cobrar(id, costo)) {
      return m.reply(`${chica(`Necesitás ${dinero(costo)} en mano para renovar ${horas}h. Tenés`)} ${dinero(saldo(id))}.`)
    }
    const hasta = extenderBanco(id, horas, m.chat)
    return m.reply(ticket(titulo('⏳', 'BANCO RENOVADO', `+${horas}h`), [
      `Costo ▸ ▼ ${dinero(costo)}`,
      `Protegido por ▸ ${duracion(Math.max(0, hasta - Date.now()))}`,
      `Saldo en mano ▸ ${dinero(saldo(id))}`
    ]))
  }
}