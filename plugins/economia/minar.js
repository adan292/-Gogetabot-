// Zyrix Bot © Axelix09
import { sumar, espera, saldo, pagaDe, enfriamientoDe, regalarItem, escudos, dinero } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { chica } from '../../src/ui.js'
import { CAT, HORA, yo, hallazgo, enfriamiento, trasRejas } from './_economia.js'

const SUELTA = ['escudo', 'boost', 'vip']

export default {
  nombres: ['minar', 'mine'],
  reaccion: '⛏️',
  ...CAT,
  descripcion: 'minar cada 20 minutos (cuidado con el derrumbe)',
  ejecutar: (m) => {
    const rejas = trasRejas(m, '⛏️', 'MINA')
    if (rejas) return m.reply(rejas)
    const id = yo(m)
    const descanso = enfriamientoDe(id, HORA / 3)
    const faltan = espera(id, 'minado', descanso)
    if (faltan) return m.reply(enfriamiento('⛏️', 'MINA', faltan, descanso, 'Te falta descansar los brazos.'))
    const suerte = Math.random()
    if (suerte < 0.08) {
      const perdida = Math.min(saldo(id), entero(15, 40))
      if (perdida) sumar(id, -perdida)
      return m.reply(hallazgo({ icono: '⛏️', oficio: 'MINA', escena: `💥 La galería se derrumbó: perdiste ${dinero(perdida)} en herramientas.`, rareza: 'vacio', total: saldo(id) }))
    }
    if (suerte < 0.2) {
      const clave = azar(SUELTA)
      const item = regalarItem(id, clave)
      if (item) {
        return m.reply(`${hallazgo({ icono: '⛏️', oficio: 'MINA', escena: `💎 Una veta brillante: dentro había un ${item.nombre}!`, rareza: 'epico', total: saldo(id) })}\n${item.icono} ${chica(item.detalle)}${clave === 'escudo' ? chica(` (tenés ${escudos(id)})`) : ''}`)
      }
      const gema = pagaDe(id, entero(250, 400))
      const total = sumar(id, gema)
      return m.reply(hallazgo({ icono: '⛏️', oficio: 'MINA', escena: '💎 Una veta brillante: ¡encontraste una gema!', rareza: 'raro', monto: gema, total }))
    }
    const paga = pagaDe(id, entero(25, 90))
    const total = sumar(id, paga)
    return m.reply(hallazgo({ icono: '⛏️', oficio: 'MINA', escena: 'Picaste piedra hasta sacar algo de mineral.', rareza: 'comun', monto: paga, total }))
  }
}
