// Zyrix Bot © Axelix09
import { sumar, espera, saldo } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { CAT, HORA, yo, hallazgo, enfriamiento } from './_economia.js'

const PECES = ['una sardina', 'un surubí', 'una trucha', 'un pejerrey', 'un dorado', 'una carpa']

export default {
  nombres: ['pescar', 'fish'],
  ...CAT,
  descripcion: 'pescá cada 30 minutos (a veces sale un tesoro)',
  ejecutar: (m) => {
    const id = yo(m)
    const faltan = espera(id, 'pesca', HORA / 2)
    if (faltan) return m.reply(enfriamiento('🎣', 'PESCA', faltan, HORA / 2, 'Los peces están dormidos.'))
    const suerte = Math.random()
    if (suerte < 0.2) return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena: 'Esperaste un buen rato y no picó nada...', rareza: 'vacio', total: saldo(id) }))
    if (suerte < 0.92) {
      const paga = entero(40, 120)
      const total = sumar(id, paga)
      return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena: `Pescaste ${azar(PECES)} y lo vendiste en el muelle.`, rareza: 'comun', monto: paga, total }))
    }
    const tesoro = entero(250, 450)
    const total = sumar(id, tesoro)
    return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena: '🧰 Del fondo sacaste un cofre con monedas.', rareza: 'epico', monto: tesoro, total }))
  }
}
