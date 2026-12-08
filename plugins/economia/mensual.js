// Zyrix Bot © Axelix09
import { sumar, espera } from '../../src/economia.js'
import { cursiva } from '../../src/ui.js'
import { entero } from '../../src/util.js'
import { CAT, DIA, yo, libro, titulo, num, signo, enfriamiento } from './_economia.js'

export default {
  nombres: ['mensual', 'monthly'],
  reaccion: '📅',
  ...CAT,
  descripcion: 'el premio más grande, una vez cada 30 días',
  ejecutar: (m) => {
    const id = yo(m)
    const faltan = espera(id, 'mensual', DIA * 30)
    if (faltan) return m.reply(enfriamiento('🗓️', 'MENSUAL', faltan, DIA * 30, 'Ya cobraste este mes.'))
    const premio = entero(5000, 7500)
    const total = sumar(id, premio)
    return m.reply(`${libro(titulo('🗓️', 'MENSUAL', 'el premio mayor'), [['premio mensual', signo(premio)]], [['SALDO', num(total)]])}\n${cursiva('Próximo cobro en 30 días.')}`)
  }
}
