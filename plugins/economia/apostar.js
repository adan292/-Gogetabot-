// Zyrix Bot © Axelix09
import { dinero, sumar } from '../../src/economia.js'
import { CAT, apuesta, titulo, pista } from './_economia.js'

export default {
  nombres: ['apostar', 'bet'],
  ...CAT,
  descripcion: 'doble o nada (45% de ganar)',
  uso: 'apostar 100|todo',
  espera: 5,
  ejecutar: (m) => {
    const a = apuesta(m, 'apostar 100')
    if (a.error) return a.error
    const gana = Math.random() < 0.45
    const total = sumar(a.id, gana ? a.n : -a.n)
    return m.reply([
      titulo('🎲', 'DOBLE O NADA', `${pista(45)} 45%`),
      `> Apuesta ▸ ${dinero(a.n)}`,
      gana ? `🎉 *GANASTE*   ▲ ${dinero(a.n)}` : `💸 *PERDISTE*   ▼ ${dinero(a.n)}`,
      `💼 Saldo ▸ ${dinero(total)}`
    ].join('\n'))
  }
}
