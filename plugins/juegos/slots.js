// Zyrix Bot © Axelix09
import { crearStore } from '../../src/store.js'
import { rutaDatabase } from '../../src/rutas.js'
import { cobrar, sumar, saldo, dinero } from '../../src/economia.js'
import { identidad, entero } from '../../src/util.js'
import { negrita, mono, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera } from './_juegos.js'
import { premiar } from '../../src/juegos.js'

const almacen = crearStore(rutaDatabase('casino.json'))
const casino = almacen.datos
casino.jackpot ??= 3000
casino.jugadas ??= 0

const SEMILLA = 3000

const SIMBOLOS = [
  { s: '🍒', peso: 8, trio: 5 },
  { s: '🍋', peso: 7, trio: 6 },
  { s: '🔔', peso: 6, trio: 8 },
  { s: '⭐', peso: 4, trio: 12 },
  { s: '7️⃣', peso: 2, trio: 25 },
  { s: '💎', peso: 1, trio: 0 }
]

const TOTAL_PESOS = SIMBOLOS.reduce((a, c) => a + c.peso, 0)

const girar = () => {
  const rueda = () => {
    let n = entero(1, TOTAL_PESOS)
    for (const x of SIMBOLOS) {
      n -= x.peso
      if (n <= 0) return x
    }
    return SIMBOLOS[0]
  }
  return [rueda(), rueda(), rueda()]
}

const tambor = (s) => mono(`┃ ${s[0].s} │ ${s[1].s} │ ${s[2].s} ┃`)

export default {
  nombres: ['slots', 'casino'],
  reaccion: '🎰',
  descripcion: 'tragamonedas con jackpot progresivo (el pozo crece con cada jugada perdida)',
  uso: 'slots 100|todo',
  categoria: 'juegos',
  espera: 5,
  ejecutar: async (m) => {
    const id = identidad(sock, m.sender)
    const tengo = saldo(id)
    const n = m.args[0] ? Number(m.args[0].replace(/\D/g, '')) : 50
    if (!n) return m.reply('Uso: slots 100\n_La apuesta va de 10 a 5000._')
    if (n < 10 || n > 5000) return m.reply('Uso: slots 100\n_La apuesta va de 10 a 5000._')
    if (n > tengo) return m.reply(`No te alcanza. Tenés ${dinero(tengo)}.`)

    if (!cobrar(id, n)) return m.reply(`No te alcanza. Tenés ${dinero(tengo)}.`)
    casino.jugadas++
    const ruedas = girar()
    const iguales = ruedas[0].s === ruedas[1].s && ruedas[1].s === ruedas[2].s
    const pares = ruedas.filter((r) => r.s === ruedas[0].s).length

    let gano = 0
    let detalle = ''
    let jackpot = false

    if (iguales && ruedas[0].s === '💎') {
      jackpot = true
      gano = Math.floor(casino.jackpot)
      casino.jackpot = SEMILLA
      detalle = '💎💎💎 ¡JACKPOT! ¡Te llevaste todo el pozo!'
    } else if (iguales) {
      gano = n * ruedas[0].trio
      detalle = `Tres ${ruedas[0].s} · pagá x${ruedas[0].trio}`
    } else if (pares === 2 && ruedas[0].s === '💎') {
      gano = n * 3
      detalle = 'Par de 💎 · pagá x3'
    } else if (pares === 2) {
      gano = n
      detalle = `Par de ${ruedas[0].s} · recuperás la apuesta`
    } else {
      casino.jackpot += Math.max(1, Math.round(n * 0.2))
      detalle = 'Nada... parte de tu apuesta alimenta el jackpot 🪙'
    }

    almacen.marcar()

    const lineas = [
      `${cabecera('🎰', 'Tragamonedas', `apuesta ${dinero(n)}`)}\n${tambor(ruedas)}`,
      gano
        ? `🎉 ${negrita(detalle)}\n> Ganancia ▸ ▲ ${dinero(gano)}${jackpot ? `\n> 🪙 El jackpot vuelve a ${dinero(SEMILLA)}` : ''}`
        : `💨 ${chica(detalle)}\n> 🪙 Jackpot acumulado ▸ ${dinero(casino.jackpot)}`
    ]

    if (gano) sumar(id, gano)
    if (jackpot) {
      const res = premiar(m.chat, id, 'slots', 0, { puntos: 5, victoria: true })
      const c = res?.cierre
      if (c) lineas.push('', `🏆 ${chica('Se cerró la semana de juegos, fijate el podio')}`)
    }

    await m.reply(lineas.join('\n\n'))
  }
}
