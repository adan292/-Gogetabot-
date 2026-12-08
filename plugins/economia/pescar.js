// Zyrix Bot © Axelix09
import { sumar, espera, saldo, pagaDe, enfriamientoDe, regalarItem, escudos } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { chica } from '../../src/ui.js'
import { CAT, HORA, yo, hallazgo, enfriamiento, trasRejas } from './_economia.js'

const PECES = ['una sardina', 'un surubí', 'una trucha', 'un pejerrey', 'un dorado', 'una carpa']
const SUELTA = ['escudo', 'boost', 'vip']

export default {
  nombres: ['pescar', 'fish'],
  reaccion: '🎣',
  ...CAT,
  descripcion: 'pescá cada 30 minutos (a veces el cofre trae un ítem)',
  ejecutar: (m) => {
    const rejas = trasRejas(m, '🎣', 'PESCA')
    if (rejas) return m.reply(rejas)
    const id = yo(m)
    const descanso = enfriamientoDe(id, HORA / 2)
    const faltan = espera(id, 'pesca', descanso)
    if (faltan) return m.reply(enfriamiento('🎣', 'PESCA', faltan, descanso, 'Los peces están dormidos.'))
    const suerte = Math.random()
    if (suerte < 0.2) {
      const escena = Math.random() < 0.5 ? 'Esperaste un buen rato y no picó nada...' : 'Picó uno enorme, pero se escapó al sacarlo del agua.'
      return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena, rareza: 'vacio', total: saldo(id) }))
    }
    if (suerte < 0.92) {
      const paga = pagaDe(id, entero(40, 120))
      const total = sumar(id, paga)
      return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena: `Pescaste ${azar(PECES)} y lo vendiste en el muelle.`, rareza: 'comun', monto: paga, total }))
    }
    const clave = azar(SUELTA)
    const item = Math.random() < 0.25 ? regalarItem(id, clave) : null
    if (item) {
      return m.reply(`${hallazgo({ icono: '🎣', oficio: 'PESCA', escena: `🧰 Del fondo sacaste un cofre: adentro había un ${item.nombre}!`, rareza: 'epico', total: saldo(id) })}\n${item.icono} ${chica(item.detalle)}${clave === 'escudo' ? chica(` (tenés ${escudos(id)})`) : ''}`)
    }
    const tesoro = pagaDe(id, entero(250, 450))
    const total = sumar(id, tesoro)
    return m.reply(hallazgo({ icono: '🎣', oficio: 'PESCA', escena: '🧰 Del fondo sacaste un cofre con monedas.', rareza: 'epico', monto: tesoro, total }))
  }
}
