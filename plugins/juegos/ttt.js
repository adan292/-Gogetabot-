// Zyrix Bot © Axelix09
import { dinero, saldo } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { objetivo, mismo, identidad, esBot, azar, normalizar } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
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

const NIVELES = { facil: 1, medio: 2, dificil: 3 }
const NOMBRE_NIVEL = { 1: 'fácil', 2: 'medio', 3: 'difícil' }

const evaluarTtt = (celdas, marca, prof, limite) => {
  const linea = ganador(celdas)
  if (linea) return celdas[linea[0]] === marca ? 10 - prof : prof - 10
  if (celdas.every(Boolean) || prof >= limite) return 0
  const mio = prof % 2 === 0
  let mejor = mio ? -Infinity : Infinity
  for (let i = 0; i < 9; i++) {
    if (celdas[i]) continue
    celdas[i] = mio ? marca : (marca === '❌' ? '⭕' : '❌')
    const v = evaluarTtt(celdas, marca, prof + 1, limite)
    celdas[i] = null
    if (mio ? v > mejor : v < mejor) mejor = v
  }
  return mejor
}

const jugadaBotTtt = (celdas, marca, nivel) => {
  const libres = celdas.map((c, i) => (c ? null : i)).filter((x) => x !== null)
  if (nivel === 1 && Math.random() < 0.5) return azar(libres)
  const limite = nivel === 1 ? 2 : nivel === 2 ? 4 : 9
  let mejores = []
  let valor = -Infinity
  for (const i of libres) {
    celdas[i] = marca
    const v = evaluarTtt(celdas, marca, 1, limite)
    celdas[i] = null
    if (v > valor) {
      valor = v
      mejores = [i]
    } else if (v === valor) mejores.push(i)
  }
  return azar(mejores)
}

const partidaBotTtt = async (m, nivel) => {
  const celdas = Array(9).fill(null)
  const id = identidad(sock, m.sender)
  await m.say(`${cabecera('❌⭕', 'Tres en raya', `vs bot · ${NOMBRE_NIVEL[nivel]}`, '1 al 9')}\n${dibujar(celdas)}\n\n▶ Turno tuyo ❌`)
  for (;;) {
    const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && /^[1-9]$/.test((x.text || '').trim()) && !celdas[Number(x.text.trim()) - 1], 60000)
    if (!r) return m.say('⌛ Partida cancelada por inactividad.')
    celdas[Number(r.text.trim()) - 1] = '❌'
    let linea = ganador(celdas)
    if (linea) {
      const res = premiar(m.chat, id, 'ttt', PREMIO + nivel * 25, { puntos: nivel, victoria: true })
      await sock.sendText(m.chat, [`${dibujar(celdas, linea)}\n\n🏆 ${negrita(`¡Me ganaste, ${arroba(m.sender)}!`)}   ${textoPremio(res)}`, notaTope(res, 'Tres en raya')].filter(Boolean).join('\n'), { mentions: [m.sender] })
      return anunciarCierre(m.chat, res)
    }
    if (celdas.every(Boolean)) return m.say(`${dibujar(celdas)}\n\n🤝 ${negrita('¡Empate!')}`)
    celdas[jugadaBotTtt(celdas, '⭕', nivel)] = '⭕'
    linea = ganador(celdas)
    if (linea) return m.say(`${dibujar(celdas, linea)}\n\n🤖 ${negrita('Te gané!')} ${chica('La revancha es gratis...')}`)
    if (celdas.every(Boolean)) return m.say(`${dibujar(celdas)}\n\n🤝 ${negrita('¡Empate!')}`)
    await sock.sendText(m.chat, `${dibujar(celdas)}\n\n▶ Turno tuyo ❌`)
  }
}

const contraBotTtt = async (m) => {
  const nivel = NIVELES[normalizar(m.args?.[1] ?? '')] ?? 2
  if (activos.has(m.chat)) return m.reply('Ya hay una partida en curso en este chat.')
  activos.add(m.chat)
  try {
    let otra = true
    while (otra) {
      await partidaBotTtt(m, nivel)
      await m.say(chica('Escribí *revancha* para otra partida (15 s).'))
      const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && /^revancha$/i.test((x.text || '').trim()), 15000)
      otra = Boolean(r)
    }
  } finally {
    activos.delete(m.chat)
  }
}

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
  reaccion: '⭕',
  soloGrupo: true,
  descripcion: 'tres en raya contra alguien (con apuesta opcional y revancha)',
  uso: 'ttt @user [apuesta]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    if (['bot', 'maquina', 'pc', 'cpu'].includes(normalizar(m.args?.[0] ?? '').trim())) return contraBotTtt(m)
    const rival = objetivo(m)
    if (!rival) return m.reply('Desafiá a alguien: ttt @user\nO jugá contra mí: ttt bot [facil|medio|dificil]')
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
