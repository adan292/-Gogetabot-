// Zyrix Bot © Axelix09
import { sumar, espera } from '../../src/economia.js'
import { azar, entero } from '../../src/util.js'
import { CAT, HORA, yo, hallazgo, enfriamiento } from './_economia.js'

const TRABAJOS = ['programaste una app', 'repartiste pizzas', 'paseaste perros', 'arreglaste una compu', 'diste clases particulares', 'vendiste empanadas', 'cuidaste un kiosco']

export default {
  nombres: ['trabajar', 'work'],
  ...CAT,
  descripcion: 'trabajá una vez por hora',
  ejecutar: (m) => {
    const id = yo(m)
    const faltan = espera(id, 'trabajo', HORA)
    if (faltan) return m.reply(enfriamiento('💼', 'TRABAJO', faltan, HORA, 'Estás cansado, descansá un rato.'))
    const paga = entero(40, 120)
    const total = sumar(id, paga)
    return m.reply(hallazgo({ icono: '💼', oficio: 'TRABAJO', escena: `Hoy ${azar(TRABAJOS)}.`, rareza: 'comun', monto: paga, total }))
  }
}
