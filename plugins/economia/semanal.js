// Zyrix Bot © Axelix09
import { sumar, espera } from '../../src/economia.js'
import { cursiva } from '../../src/ui.js'
import { entero } from '../../src/util.js'
import { CAT, DIA, yo, libro, titulo, num, signo, enfriamiento } from './_economia.js'

export default {
  nombres: ['semanal'],
  reaccion: '📅',
  ...CAT,
  descripcion: 'premio grande una vez por semana',
  ejecutar: (m) => {
    const id = yo(m)
    const faltan = espera(id, 'semanal', DIA * 7)
    if (faltan) return m.reply(enfriamiento('📅', 'SEMANAL', faltan, DIA * 7, 'Ya cobraste esta semana.'))
    const premio = entero(1200, 2000)
    const total = sumar(id, premio)
    return m.reply(`${libro(titulo('📅', 'SEMANAL'), [['premio semanal', signo(premio)]], [['SALDO', num(total)]])}\n${cursiva('Próximo cobro en 7 días.')}`)
  }
}
