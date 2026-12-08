// Zyrix Bot © Axelix09
import { dinero, sumar } from '../../src/economia.js'
import { multiplicadorApuestas } from '../../src/mercado.js'
import { entero } from '../../src/util.js'
import { CAT, apuesta, titulo, lineaMercado } from './_economia.js'

const EMOJIS = { rojo: '🔴', negro: '⚫', verde: '🟢' }
const COLORES = Object.keys(EMOJIS)

const historial = new Map()

export default {
  nombres: ['ruleta', 'roulette'],
  reaccion: '🎡',
  ...CAT,
  descripcion: 'ruleta de casino',
  uso: 'ruleta 100 rojo|negro|verde',
  espera: 5,
  ejecutar: (m) => {
    const a0 = m.args[0]?.toLowerCase()
    const a1 = m.args[1]?.toLowerCase()
    const color = COLORES.includes(a1) ? a1 : COLORES.includes(a0) ? a0 : null
    if (!color) return m.reply('Uso: ruleta 100 rojo|negro|verde\n_Rojo y negro pagan x2, verde x14._')
    const a = apuesta(m, 'ruleta 100 rojo', color === a0 ? 1 : 0)
    if (a.error) return a.error
    const bola = entero(0, 36)
    const salio = bola === 0 ? 'verde' : bola % 2 === 0 ? 'negro' : 'rojo'
    const gana = salio === color
    const mult = multiplicadorApuestas()
    const ganancia = gana ? a.n * (color === 'verde' ? 13 : 1) * mult : -a.n
    const total = sumar(a.id, ganancia)
    const anteriores = [`${EMOJIS[salio]}${bola}`, ...(historial.get(m.chat) || [])].slice(0, 8)
    historial.set(m.chat, anteriores)
    return m.reply([
      titulo('🎡', 'RULETA', 'mesa de 37 números'),
      `> Apuesta ▸ ${dinero(a.n)} al ${EMOJIS[color]} *${color.toUpperCase()}*`,
      `Salió  ${EMOJIS[salio]} *${bola}*  _${salio}_`,
      gana ? `🎉 *GANASTE*   ▲ ${dinero(ganancia)}` : `💸 *PERDISTE*   ▼ ${dinero(a.n)}`,
      `💼 Saldo ▸ ${dinero(total)}`,
      `📜 Últimos ▸ ${anteriores.join('  ')}`,
      lineaMercado()
    ].filter(Boolean).join('\n'))
  }
}