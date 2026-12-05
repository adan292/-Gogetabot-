// Zyrix Bot © Axelix09
import { sumar, espera } from '../../src/economia.js'
import { entero } from '../../src/util.js'
import { CAT, HORA, yo, hallazgo, enfriamiento } from './_economia.js'

export default {
  nombres: ['minar', 'mine'],
  ...CAT,
  descripcion: 'minar cada 20 minutos (a veces sale una gema)',
  ejecutar: (m) => {
    const id = yo(m)
    const faltan = espera(id, 'minado', HORA / 3)
    if (faltan) return m.reply(enfriamiento('⛏️', 'MINA', faltan, HORA / 3, 'Te falta descansar los brazos.'))
    if (Math.random() < 0.12) {
      const gema = entero(250, 400)
      const total = sumar(id, gema)
      return m.reply(hallazgo({ icono: '⛏️', oficio: 'MINA', escena: '💎 Una veta brillante: ¡encontraste una gema!', rareza: 'raro', monto: gema, total }))
    }
    const paga = entero(25, 90)
    const total = sumar(id, paga)
    return m.reply(hallazgo({ icono: '⛏️', oficio: 'MINA', escena: 'Picaste piedra hasta sacar algo de mineral.', rareza: 'comun', monto: paga, total }))
  }
}
