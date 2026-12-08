// Zyrix Bot © Axelix09
import { sumar, espera, saldo, pagaDe, enfriamientoDe } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { CAT, HORA, yo, hallazgo, enfriamiento, trasRejas } from './_economia.js'

const PRESAS = ['una liebre', 'un pato', 'una perdiz', 'un conejo', 'una vizcacha']

export default {
  nombres: ['cazar', 'hunt'],
  reaccion: '🏹',
  ...CAT,
  descripcion: 'salí de caza cada 45 minutos (la presa grande paga más)',
  ejecutar: (m) => {
    const rejas = trasRejas(m, '🏹', 'CAZA')
    if (rejas) return m.reply(rejas)
    const id = yo(m)
    const descanso = enfriamientoDe(id, HORA * 0.75)
    const faltan = espera(id, 'caza', descanso)
    if (faltan) return m.reply(enfriamiento('🏹', 'CAZA', faltan, descanso, 'Todavía estás armando el equipo.'))
    const suerte = Math.random()
    if (suerte < 0.3) return m.reply(hallazgo({ icono: '🏹', oficio: 'CAZA', escena: 'Volviste con las manos vacías. Ni una huella.', rareza: 'vacio', total: saldo(id) }))
    if (suerte < 0.85) {
      const paga = pagaDe(id, entero(50, 110))
      const total = sumar(id, paga)
      return m.reply(hallazgo({ icono: '🏹', oficio: 'CAZA', escena: `Cazaste ${azar(PRESAS)} y la vendiste en el pueblo.`, rareza: 'comun', monto: paga, total }))
    }
    const paga = pagaDe(id, entero(160, 260))
    const total = sumar(id, paga)
    return m.reply(hallazgo({ icono: '🏹', oficio: 'CAZA', escena: '🦌 ¡Presa grande! Un ciervo vale mucho.', rareza: 'raro', monto: paga, total }))
  }
}
