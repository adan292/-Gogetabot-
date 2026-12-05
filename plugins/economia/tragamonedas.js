// Zyrix Bot © Axelix09
import { dinero, sumar } from '../../src/economia.js'
import { azar } from '../../src/util.js'
import { CAT, apuesta, titulo } from './_economia.js'

const FIGURAS = ['🍒', '🍋', '🍇', '🔔', '⭐', '💎']

export default {
  nombres: ['tragamonedas', 'slots'],
  ...CAT,
  descripcion: 'tragamonedas con premios de hasta ×15',
  uso: 'slots 100|todo',
  espera: 5,
  ejecutar: (m) => {
    const a = apuesta(m, 'slots 100')
    if (a.error) return a.error
    const rodillos = [azar(FIGURAS), azar(FIGURAS), azar(FIGURAS)]
    const iguales = new Set(rodillos).size
    const mult = iguales === 1 ? (rodillos[0] === '💎' ? 15 : 8) : iguales === 2 ? 1.5 : 0
    const ganancia = Math.floor(a.n * mult) - a.n
    const total = sumar(a.id, ganancia)
    const veces = String(mult).replace('.', ',')
    const cierre = mult === 15
      ? `🎊 *SUPER JACKPOT* ×${veces}   ▲ ${dinero(ganancia)}`
      : mult >= 8
        ? `🎊 *JACKPOT* ×${veces}   ▲ ${dinero(ganancia)}`
        : mult
          ? `✨ *PAR* ×${veces}   ▲ ${dinero(ganancia)}`
          : `❌ *SIN PREMIO*   ▼ ${dinero(a.n)}`
    return m.reply([
      titulo('🎰', 'TRAGAMONEDAS', `apuesta ${dinero(a.n)}`),
      `▶  ${rodillos.join(' ｜ ')}  ◀`,
      cierre,
      `💼 Saldo ▸ ${dinero(total)}`
    ].join('\n'))
  }
}
