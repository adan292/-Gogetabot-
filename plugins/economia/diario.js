// Zyrix Bot © Axelix09
import { sumar, ficha, marcar, escudos, consumirEscudo, pagaDe } from '../../src/economia.js'
import { entero } from '../../src/util.js'
import { cursiva, chica } from '../../src/ui.js'
import { CAT, yo, libro, titulo, pista, num, signo, enfriamiento, diaHoy, ayerDe, faltanDia, DIA } from './_economia.js'

export default {
  nombres: ['diario', 'daily'],
  reaccion: '🎁',
  ...CAT,
  descripcion: 'premio diario con racha (se renueva a medianoche)',
  ejecutar: (m) => {
    const id = yo(m)
    const f = ficha(id)
    const hoy = diaHoy()
    if (f.diarioDia === hoy) return m.reply(enfriamiento('🎁', 'DIARIO', faltanDia(), DIA, 'Ya cobraste hoy. Volvé mañana.'))
    const yaTeniaRacha = (f.racha || 0) > 1
    const continuaba = f.diarioDia === ayerDe(hoy)
    const escudoUsado = !continuaba && yaTeniaRacha && consumirEscudo(id)
    f.racha = continuaba || escudoUsado ? Math.min((f.racha || 0) + 1, 10) : 1
    f.diarioDia = hoy
    marcar()
    const base = pagaDe(id, entero(200, 400))
    const bonus = f.racha * 25
    const total = sumar(id, base + bonus)
    const notas = [f.racha < 10 ? `Volvé mañana: la racha suma ${num(25)} más cada día.` : 'Racha al máximo: ya cobrás el bonus completo.']
    if (escudoUsado) notas.push(`🛡️ Se consumió un escudo y tu racha sobrevivió (quedan ${escudos(id)}).`)
    return m.reply(`${libro(titulo('🎁', 'DIARIO', `racha ${f.racha}/10`), [['base', signo(base)], [`racha x${f.racha}`, signo(bonus)]], [['COBRADO', signo(base + bonus)], ['SALDO', num(total)]])}\n🔥 ${pista(f.racha, 10)}\n${cursiva(notas.join(' '))}\n💼 ${chica('En mano')} ▸ ${num(total)}`)
  }
}
