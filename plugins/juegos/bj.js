// Zyrix Bot © Axelix09
import { sumar, saldo, dinero } from '../../src/economia.js'
import { mezclar, identidad, mismo, cantidad } from '../../src/util.js'
import { negrita, mono, cursiva } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera } from './_juegos.js'

const PALOS = ['♠️', '♥️', '♦️', '♣️']

const VALORES = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const FIGURAS = ['J', 'Q', 'K']

const mazo = () => mezclar(PALOS.flatMap((p) => VALORES.map((v) => ({ v, p }))))

export const puntos = (mano) => {
  let suma = mano.reduce((a, c) => a + (c.v === 'A' ? 11 : FIGURAS.includes(c.v) ? 10 : Number(c.v)), 0)
  let ases = mano.filter((c) => c.v === 'A').length
  while (suma > 21 && ases > 0) {
    suma -= 10
    ases--
  }
  return suma
}

const carta = (c) => `[${c.v}${c.p.replace('\uFE0F', '')}]`

const ver = (mano) => mano.map(carta).join(' ')

const linea = (rotulo, cartas, pts) => `${rotulo}  ${cartas.padEnd(20)}${String(pts).padStart(3)}`

const mesa = (mia, casa, oculta) =>
  mono([linea('CASA', oculta ? `${carta(casa[0])} [??]` : ver(casa), oculta ? '?' : puntos(casa)), linea('VOS ', ver(mia), puntos(mia))].join('\n'))

const jugando = new Set()

export default {
  nombres: ['bj', 'blackjack'],
  reaccion: '🃏',
  descripcion: 'blackjack contra la casa',
  uso: 'bj 100|todo',
  categoria: 'juegos',
  espera: 5,
  ejecutar: async (m) => {
    const id = identidad(sock, m.sender)
    if (jugando.has(id)) return m.reply('Ya tenés una mano en juego 🃏')
    const tengo = saldo(id)
    const n = cantidad(m.args[0], tengo)
    if (!n) return m.reply('Uso: bj 100\n_Podés usar "todo" o "mitad"._')
    if (n < 10) return m.reply('La apuesta mínima es 10.')
    if (n > tengo) return m.reply(`No te alcanza. Tenés ${dinero(tengo)}.`)

    jugando.add(id)
    sumar(id, -n)
    let liquidado = false
    const cobrar = (monto) => {
      liquidado = true
      return sumar(id, monto)
    }

    try {
      const baraja = mazo()
      const mia = [baraja.pop(), baraja.pop()]
      const casa = [baraja.pop(), baraja.pop()]
      const cierre = (titulo, monto) => {
        const total = cobrar(monto)
        return m.say(`${cabecera('🃏', 'Blackjack', `apuesta ${dinero(n)}`)}\n${mesa(mia, casa, false)}\n${titulo}\n💼 Saldo ▸ ${dinero(total)}`)
      }

      if (puntos(mia) === 21) {
        if (puntos(casa) === 21) return cierre(`🤝 ${negrita('EMPATE')}  ${cursiva('los dos tienen blackjack')}`, n)
        return cierre(`🎉 ${negrita('BLACKJACK')}   ▲ ${dinero(Math.floor(n * 1.5))}`, Math.floor(n * 2.5))
      }

      await m.reply(`${cabecera('🃏', 'Blackjack', `apuesta ${dinero(n)}`)}\n${mesa(mia, casa, true)}\n${cursiva('Escribí *pedir* o *plantarme* (40 s)')}`)

      for (;;) {
        const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && /^(pedir|carta|plantarme|plantarse|quedarme)$/i.test((x.text || '').trim()), 40000)
        if (!r || /^(plantarme|plantarse|quedarme)$/i.test(r.text.trim())) break
        mia.push(baraja.pop())
        if (puntos(mia) > 21) return cierre(`💥 ${negrita('TE PASASTE')}   ▼ ${dinero(n)}`, 0)
        if (puntos(mia) === 21) break
        await m.say(`${mesa(mia, casa, true)}\n${cursiva('*pedir* o *plantarme*')}`)
      }

      while (puntos(casa) < 17) casa.push(baraja.pop())
      const yo = puntos(mia)
      const ella = puntos(casa)
      if (ella > 21 || yo > ella) return cierre(`🎉 ${negrita('GANASTE')}   ▲ ${dinero(n)}`, n * 2)
      if (yo === ella) return cierre(`🤝 ${negrita('EMPATE')}  ${cursiva('te devuelvo la apuesta')}`, n)
      return cierre(`😎 ${negrita('GANÓ LA CASA')}   ▼ ${dinero(n)}`, 0)
    } finally {
      if (!liquidado) sumar(id, n)
      jugando.delete(id)
    }
  }
}
