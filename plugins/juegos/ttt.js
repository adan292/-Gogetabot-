// Zyrix Bot © Axelix09
import { dinero, saldo } from '../../src/economia.js'
import { objetivo, mismo, identidad, esBot } from '../../src/util.js'
import { arroba, negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera, desafio, venceTiempo, pedirRevancha, leerApuesta, cerrarPartida, notaTope } from './_juegos.js'
import { anunciarCierre } from './_motor.js'

const NUMEROS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣']

const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]]

const PREMIO = 100
const REVANCHAS = 4

const dibujar = (celdas, ganadora = []) =>
  [0, 3, 6].map((i) => celdas.slice(i, i + 3).map((c, j) => (ganadora.includes(i + j) ? '🟩' : c || NUMEROS[i + j])).join('')).join('\n')

const ganador = (celdas) => LINEAS.find(([a, b, c]) => celdas[a] && celdas[a] === celdas[b] && celdas[a] === celdas[c])

const turno = (jid, marca) => `▶ Turno de ${arroba(jid)} ${marca}`

const activos = new Set()

const textoPremio = (res) => `▲ ${dinero(res.pagado)}${res.apuesta ? ' (apuesta)' : ''}`

const partida = async (m, jugadores, apuesta, vuelta) => {
  const celdas = Array(9).fill(null)
  let actualTurno = 0
  await m.say(`${cabecera('❌⭕', vuelta ? `Revancha ${vuelta}` : 'Tres en raya', '1 al 9')}\n${dibujar(celdas)}\n\n${turno(jugadores[0].jid, '❌')}`, { mentions: [jugadores[0].jid] })
  for (;;) {
    const actual = jugadores[actualTurno]
    const otro = jugadores[1 - actualTurno]
    const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, actual.jid) && /^[1-9]$/.test((x.text || '').trim()) && !celdas[Number(x.text.trim()) - 1], 60000)
    if (!r) {
      const res = cerrarPartida(m.chat, 'ttt', otro.jid, actual.jid, PREMIO, apuesta)
      await sock.sendText(m.chat, [venceTiempo(actual.jid, otro.jid, res.pagado), notaTope(res, 'Tres en raya')].filter(Boolean).join('\n'), { mentions: [actual.jid, otro.jid] })
      await anunciarCierre(m.chat, res)
      return { fin: 'tiempo' }
    }
    celdas[Number(r.text.trim()) - 1] = actual.marca
    const linea = ganador(celdas)
    if (linea) {
      const res = cerrarPartida(m.chat, 'ttt', actual.jid, otro.jid, PREMIO, apuesta)
      await sock.sendText(m.chat, [`${dibujar(celdas, linea)}\n\n🏆 ${negrita(`¡Ganó ${arroba(actual.jid)} ${actual.marca}!`)}   ${textoPremio(res)}`, notaTope(res, 'Tres en raya')].filter(Boolean).join('\n'), { mentions: [actual.jid] })
      await anunciarCierre(m.chat, res)
      return { fin: 'victoria', ganador: actual.jid, perdedor: otro.jid }
    }
    if (celdas.every(Boolean)) {
      await m.say(`${dibujar(celdas)}\n\n🤝 ${negrita('¡Empate!')}`)
      return { fin: 'empate' }
    }
    actualTurno = 1 - actualTurno
    await sock.sendText(m.chat, `${dibujar(celdas)}\n\n${turno(jugadores[actualTurno].jid, jugadores[actualTurno].marca)}`, { mentions: [jugadores[actualTurno].jid] })
  }
}

export default {
  nombres: ['ttt', 'tresenraya', 'tictactoe'],
  soloGrupo: true,
  descripcion: 'tres en raya contra alguien (con apuesta opcional y revancha)',
  uso: 'ttt @user [apuesta]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const rival = objetivo(m)
    if (!rival) return m.reply('Desafiá a alguien: ttt @user')
    if (mismo(sock, rival, m.sender)) return m.reply('Necesitás un rival que no seas vos 😅')
    if (esBot(sock, rival)) return m.reply('Yo no juego, soy el árbitro 😎')
    const yo = identidad(sock, m.sender)
    const el = identidad(sock, rival)
    const ap = leerApuesta(m, yo, el)
    if (ap.error) return m.reply(ap.error)
    if (activos.has(m.chat)) return m.reply('Ya hay una partida en curso en este chat.')
    activos.add(m.chat)
    try {
      const linea = ap.n ? `Apuesta ▸ ${dinero(ap.n)} cada uno` : `Premio ▸ ${dinero(PREMIO)}`
      await m.say(desafio('❌⭕', 'Tres en raya', [['❌', m.sender], ['⭕', rival]], [linea]), { mentions: [m.sender, rival] })
      const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
      if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Desafío cancelado.')

      let jugadores = [{ jid: m.sender, marca: '❌' }, { jid: rival, marca: '⭕' }]
      for (let vuelta = 0; vuelta <= REVANCHAS; vuelta++) {
        if (ap.n && (saldo(yo) < ap.n || saldo(el) < ap.n)) {
          await m.say('Alguno se quedó sin monedas, no hay más partidas 🤷')
          break
        }
        const r = await partida(m, jugadores, ap.n, vuelta)
        if (r.fin === 'tiempo' || vuelta === REVANCHAS) break
        if (!(await pedirRevancha(m.chat, [m.sender, rival]))) break
        const primero = r.perdedor || jugadores[1].jid
        const segundo = primero === m.sender ? rival : m.sender
        jugadores = [{ jid: primero, marca: '❌' }, { jid: segundo, marca: '⭕' }]
      }
    } finally {
      activos.delete(m.chat)
    }
  }
}
