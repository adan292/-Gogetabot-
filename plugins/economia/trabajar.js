// Zyrix Bot © Axelix09
import { sumar, espera, saldo, pagaDe, enfriamientoDe } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { CAT, HORA, yo, hallazgo, enfriamiento, trasRejas } from './_economia.js'

const TRABAJOS = ['programaste una app', 'repartiste pizzas', 'paseaste perros', 'arreglaste una compu', 'diste clases particulares', 'vendiste empanadas', 'cuidaste un kiosco']

export default {
  nombres: ['trabajar', 'work'],
  reaccion: '💼',
  ...CAT,
  descripcion: 'trabajá una vez por hora',
  ejecutar: (m) => {
    const rejas = trasRejas(m, '💼', 'TRABAJO')
    if (rejas) return m.reply(rejas)
    const id = yo(m)
    const descanso = enfriamientoDe(id, HORA)
    const faltan = espera(id, 'trabajo', descanso)
    if (faltan) return m.reply(enfriamiento('💼', 'TRABAJO', faltan, descanso, 'Estás cansado, descansá un rato.'))
    if (Math.random() < 0.08) return m.reply(hallazgo({ icono: '💼', oficio: 'TRABAJO', escena: 'Hiciste el trabajo pero el cliente nunca apareció a pagar.', rareza: 'vacio', total: saldo(id) }))
    const paga = pagaDe(id, entero(40, 120))
    const total = sumar(id, paga)
    return m.reply(hallazgo({ icono: '💼', oficio: 'TRABAJO', escena: `Hoy ${azar(TRABAJOS)}.`, rareza: 'comun', monto: paga, total }))
  }
}
