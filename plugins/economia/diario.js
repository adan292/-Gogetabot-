// Zyrix Bot © Axelix09
import { sumar, ficha, espera } from '../../src/economia.js'
import { cursiva } from '../../src/ui.js'
import { entero } from '../../src/util.js'
import { CAT, DIA, yo, libro, titulo, pista, num, signo, enfriamiento } from './_economia.js'

export default {
  nombres: ['diario', 'daily'],
  ...CAT,
  descripcion: 'premio diario con racha',
  ejecutar: (m) => {
    const id = yo(m)
    const f = ficha(id)
    const ultimo = f.diario || 0
    const faltan = espera(id, 'diario', DIA)
    if (faltan) return m.reply(enfriamiento('🎁', 'DIARIO', faltan, DIA, 'Ya cobraste hoy.'))
    f.racha = Date.now() - ultimo < DIA * 2 && ultimo ? Math.min((f.racha || 0) + 1, 10) : 1
    const base = entero(200, 400)
    const bonus = f.racha * 25
    const total = sumar(id, base + bonus)
    const nota = f.racha < 10 ? `Volvé mañana: la racha suma ${num(25)} más cada día.` : 'Racha al máximo: ya cobrás el bonus completo.'
    return m.reply(`${libro(titulo('🎁', 'DIARIO', `racha ${f.racha}/10`), [['base', signo(base)], [`racha x${f.racha}`, signo(bonus)]], [['COBRADO', signo(base + bonus)], ['SALDO', num(total)]])}\n🔥 ${pista(f.racha, 10)}\n${cursiva(nota)}`)
  }
}
