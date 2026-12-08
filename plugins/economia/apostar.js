// Zyrix Bot © Axelix09
import { dinero, sumar } from '../../src/economia.js'
import { multiplicadorApuestas } from '../../src/mercado.js'
import { CAT, apuesta, titulo, pista, lineaMercado } from './_economia.js'

export default {
  nombres: ['apostar', 'bet'],
  reaccion: '🎲',
  ...CAT,
  descripcion: 'doble o nada (45% de ganar)',
  uso: 'apostar 100|todo',
  espera: 5,
  ejecutar: (m) => {
    const a = apuesta(m, 'apostar 100')
    if (a.error) return a.error
    const gana = Math.random() < 0.45
    const mult = multiplicadorApuestas()
    const premio = a.n * mult
    const total = sumar(a.id, gana ? premio : -a.n)
    return m.reply([
      titulo('🎲', 'DOBLE O NADA', `${pista(45)} 45%${mult > 1 ? ` · x${mult}` : ''}`),
      `> Apuesta ▸ ${dinero(a.n)}`,
      gana ? `🎉 *GANASTE*   ▲ ${dinero(premio)}` : `💸 *PERDISTE*   ▼ ${dinero(a.n)}`,
      `💼 Saldo ▸ ${dinero(total)}`,
      lineaMercado()
    ].filter(Boolean).join('\n'))
  }
}
