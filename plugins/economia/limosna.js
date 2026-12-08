// Zyrix Bot © Axelix09
import { sumar, espera, total, dinero } from '../../src/economia.js'
import { CAT, HORA, yo, hallazgo, enfriamiento, titulo, ticket } from './_economia.js'

const MINIMO = 50

const AYUDA = 100

export default {
  nombres: ['limosna'],
  reaccion: '🥺',
  ...CAT,
  descripcion: 'una mano si te quedaste casi sin monedas',
  ejecutar: (m) => {
    const id = yo(m)
    if (total(id) >= MINIMO) return m.reply(ticket(titulo('🙏', 'LIMOSNA', 'no corresponde'), [`Todavía tenés ${dinero(total(id))} entre mano y banco.`, 'Esto es solo para quien se quedó sin nada 😏']))
    const faltan = espera(id, 'limosna', HORA * 6)
    if (faltan) return m.reply(enfriamiento('🙏', 'LIMOSNA', faltan, HORA * 6, 'Ya te ayudaron hace poco.'))
    const nuevo = sumar(id, AYUDA)
    return m.reply(hallazgo({ icono: '🙏', oficio: 'LIMOSNA', escena: 'Alguien se compadeció de vos. Usalas bien.', rareza: 'comun', monto: AYUDA, total: nuevo }))
  }
}
