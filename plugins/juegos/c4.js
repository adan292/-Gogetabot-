// Zyrix Bot © Axelix09
import { dinero, saldo } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { objetivo, mismo, identidad, esBot, azar, normalizar } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera, desafio, venceTiempo, pedirRevancha, leerApuesta, cerrarPartida, notaTope } from './_juegos.js'
import { anunciarCierre } from './_motor.js'

const FILAS = 6

const COLUMNAS = 7

const PREMIO = 150

const REVANCHAS = 4

const ENCABEZADO = '1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣'

const dibujar = (t, ganadora = [], ultima = -1) => {
  const guia = Array.from({ length: COLUMNAS }, (_, i) => (i === ultima ? '🔽' : '▫️')).join('')
  const filas = t.map((fila, f) => fila.map((c, j) => (ganadora.some(([i, k]) => i === f && k === j) ? '🟩' : c || '⚪')).join(''))
  return [...(ultima >= 0 ? [guia] : []), ENCABEZADO, ...filas].join('\n')
}

const soltarFicha = (t, col, marca) => {
  for (let f = FILAS - 1; f >= 0; f--) {
    if (!t[f][col]) {
      t[f][col] = marca
      return f
    }
  }
  return -1
}

const hayCuatro = (t, f, c) => {
  const marca = t[f][c]
  return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([df, dc]) => {
    let n = 1
    for (const signo of [1, -1]) {
      let i = f + df * signo
      let j = c + dc * signo
      while (i >= 0 && i < FILAS && j >= 0 && j < COLUMNAS && t[i][j] === marca) {
        n++
        i += df * signo
        j += dc * signo
      }
    }
    return n >= 4
  })
}

const lineaGanadora = (t, f, c) => {
  const marca = t[f][c]
  for (const [df, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const celdas = [[f, c]]
    for (const signo of [1, -1]) {
      let i = f + df * signo
      let j = c + dc * signo
      while (i >= 0 && i < FILAS && j >= 0 && j < COLUMNAS && t[i][j] === marca) {
        celdas.push([i, j])
        i += df * signo
        j += dc * signo
      }
    }
    if (celdas.length >= 4) return celdas
  }
  return []
}

const turno = (jid, marca) => `▶ Turno de ${arroba(jid)} ${marca}`

const activos = new Set()

const textoPremio = (res) => `▲ ${dinero(res.pagado)}${res.apuesta ? ' (apuesta)' : ''}`

const NIVELES = { facil: 1, medio: 2, dificil: 3 }
const NOMBRE_NIVEL = { 1: 'fácil', 2: 'medio', 3: 'difícil' }

const ROJO = '🔴'
const AMARILLO = '🟡'

const hayGanador = (t, marca) => {
  for (let f = 0; f < FILAS; f++) {
    for (let c = 0; c < COLUMNAS; c++) {
      for (const [df, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
        let n = 0
        let i = f
        let j = c
        while (i >= 0 && i < FILAS && j >= 0 && j < COLUMNAS && t[i][j] === marca) {
          n++
          i += df
          j += dc
        }
        if (n >= 4) return true
      }
    }
  }
  return false
}

const puntajeVentana = (celdas, yo, rival) => {
  const mios = celdas.filter((x) => x === yo).length
  const suyos = celdas.filter((x) => x === rival).length
  if (mios && suyos) return 0
  if (mios === 3) return 8
  if (mios === 2) return 2
  if (suyos === 3) return -11
  if (suyos === 2) return -2
  return 0
}

const heuristicaC4 = (t, yo, rival) => {
  let v = 0
  const ventanas = []
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLUMNAS; c++) {
    if (c + 3 < COLUMNAS) ventanas.push([t[f][c], t[f][c + 1], t[f][c + 2], t[f][c + 3]])
    if (f + 3 < FILAS) ventanas.push([t[f][c], t[f + 1][c], t[f + 2][c], t[f + 3][c]])
    if (f + 3 < FILAS && c + 3 < COLUMNAS) ventanas.push([t[f][c], t[f + 1][c + 1], t[f + 2][c + 2], t[f + 3][c + 3]])
    if (f + 3 < FILAS && c - 3 >= 0) ventanas.push([t[f][c], t[f + 1][c - 1], t[f + 2][c - 2], t[f + 3][c - 3]])
  }
  for (const w of ventanas) v += puntajeVentana(w, yo, rival)
  for (let f = 0; f < FILAS; f++) if (t[f][3] === yo) v += 3
  return v
}

const evaluarC4 = (t, yo, rival, prof, limite) => {
  if (hayGanador(t, yo)) return 10000 - prof
  if (hayGanador(t, rival)) return prof - 10000
  if (prof >= limite || t[0].every(Boolean)) return heuristicaC4(t, yo, rival)
  const maximizo = prof % 2 === 0
  let mejor = maximizo ? -Infinity : Infinity
  let hubo = false
  for (let c = 0; c < COLUMNAS; c++) {
    if (t[0][c]) continue
    hubo = true
    const f = soltarFicha(t, c, maximizo ? yo : rival)
    const v = evaluarC4(t, yo, rival, prof + 1, limite)
    t[f][c] = null
    if (maximizo ? v > mejor : v < mejor) mejor = v
  }
  if (!hubo) return heuristicaC4(t, yo, rival)
  return mejor
}

const jugadaBotC4 = (t, marca, nivel) => {
  const validas = t[0].map((c, i) => (c ? null : i)).filter((x) => x !== null)
  if (nivel === 1 && Math.random() < 0.5) return azar(validas)
  const limite = nivel === 1 ? 2 : nivel === 2 ? 3 : 5
  const rival = marca === ROJO ? AMARILLO : ROJO
  let mejores = []
  let valor = -Infinity
  for (const c of validas) {
    const f = soltarFicha(t, c, marca)
    const v = evaluarC4(t, marca, rival, 1, limite)
    t[f][c] = null
    if (v > valor) {
      valor = v
      mejores = [c]
    } else if (v === valor) mejores.push(c)
  }
  return azar(mejores)
}

const partidaBotC4 = async (m, nivel) => {
  const tablero = Array.from({ length: FILAS }, () => Array(COLUMNAS).fill(null))
  const id = identidad(sock, m.sender)
  await m.say(`${cabecera('🔴🟡', 'Conecta 4', `vs bot · ${NOMBRE_NIVEL[nivel]}`, 'columnas 1 al 7')}\n${dibujar(tablero)}\n\n▶ Turno tuyo 🔴`)
  for (;;) {
    const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && /^[1-7]$/.test((x.text || '').trim()) && !tablero[0][Number(x.text.trim()) - 1], 60000)
    if (!r) return m.say('⌛ Partida cancelada por inactividad.')
    const col = Number(r.text.trim()) - 1
    const fila = soltarFicha(tablero, col, ROJO)
    if (hayCuatro(tablero, fila, col)) {
      const res = premiar(m.chat, id, 'c4', PREMIO + nivel * 50, { puntos: nivel, victoria: true })
      await sock.sendText(m.chat, [`${dibujar(tablero, lineaGanadora(tablero, fila, col), col)}\n\n🏆 ${negrita(`¡Me ganaste, ${arroba(m.sender)}!`)}   ${textoPremio(res)}`, notaTope(res, 'Conecta 4')].filter(Boolean).join('\n'), { mentions: [m.sender] })
      return anunciarCierre(m.chat, res)
    }
    if (tablero[0].every(Boolean)) return m.say(`${dibujar(tablero)}\n\n🤝 ${negrita('¡Empate!')}`)
    const colBot = jugadaBotC4(tablero, AMARILLO, nivel)
    const filaBot = soltarFicha(tablero, colBot, AMARILLO)
    if (hayCuatro(tablero, filaBot, colBot)) return m.say(`${dibujar(tablero, lineaGanadora(tablero, filaBot, colBot), colBot)}\n\n🤖 ${negrita('Te gané!')} ${chica('La revancha es gratis...')}`)
    if (tablero[0].every(Boolean)) return m.say(`${dibujar(tablero)}\n\n🤝 ${negrita('¡Empate!')}`)
    await sock.sendText(m.chat, `${dibujar(tablero, [], colBot)}\n\n▶ Turno tuyo 🔴`)
  }
}

const contraBotC4 = async (m) => {
  const nivel = NIVELES[normalizar(m.args?.[1] ?? '')] ?? 2
  if (activos.has(m.chat)) return m.reply('Ya hay una partida en curso en este chat.')
  activos.add(m.chat)
  try {
    let otra = true
    while (otra) {
      await partidaBotC4(m, nivel)
      await m.say(chica('Escribí *revancha* para otra partida (15 s).'))
      const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && /^revancha$/i.test((x.text || '').trim()), 15000)
      otra = Boolean(r)
    }
  } finally {
    activos.delete(m.chat)
  }
}

const partida = async (m, jugadores, apuesta, vuelta) => {
  const tablero = Array.from({ length: FILAS }, () => Array(COLUMNAS).fill(null))
  let actualTurno = 0
  await m.say(`${cabecera('🔴🟡', vuelta ? `Revancha ${vuelta}` : 'Conecta 4', 'columnas 1 al 7')}\n${dibujar(tablero)}\n\n${turno(jugadores[0].jid, '🔴')}`, { mentions: [jugadores[0].jid] })
  for (;;) {
    const actual = jugadores[actualTurno]
    const otro = jugadores[1 - actualTurno]
    const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, actual.jid) && /^[1-7]$/.test((x.text || '').trim()) && !tablero[0][Number(x.text.trim()) - 1], 60000)
    if (!r) {
      const res = cerrarPartida(m.chat, 'c4', otro.jid, actual.jid, PREMIO, apuesta)
      await sock.sendText(m.chat, [venceTiempo(actual.jid, otro.jid, res.pagado), notaTope(res, 'Conecta 4')].filter(Boolean).join('\n'), { mentions: [actual.jid, otro.jid] })
      await anunciarCierre(m.chat, res)
      return { fin: 'tiempo' }
    }
    const col = Number(r.text.trim()) - 1
    const fila = soltarFicha(tablero, col, actual.marca)
    if (hayCuatro(tablero, fila, col)) {
      const res = cerrarPartida(m.chat, 'c4', actual.jid, otro.jid, PREMIO, apuesta)
      await sock.sendText(m.chat, [`${dibujar(tablero, lineaGanadora(tablero, fila, col), col)}\n\n🏆 ${negrita(`¡Ganó ${arroba(actual.jid)} ${actual.marca}!`)}   ${textoPremio(res)}`, notaTope(res, 'Conecta 4')].filter(Boolean).join('\n'), { mentions: [actual.jid] })
      await anunciarCierre(m.chat, res)
      return { fin: 'victoria', ganador: actual.jid, perdedor: otro.jid }
    }
    if (tablero[0].every(Boolean)) {
      await m.say(`${dibujar(tablero, [], col)}\n\n🤝 ${negrita('¡Empate!')}`)
      return { fin: 'empate' }
    }
    actualTurno = 1 - actualTurno
    await sock.sendText(m.chat, `${dibujar(tablero, [], col)}\n\n${turno(jugadores[actualTurno].jid, jugadores[actualTurno].marca)}`, { mentions: [jugadores[actualTurno].jid] })
  }
}

export default {
  nombres: ['c4', 'conecta4', '4enlinea'],
  reaccion: '🔴',
  soloGrupo: true,
  descripcion: 'conecta 4 contra alguien (con apuesta opcional y revancha)',
  uso: 'c4 @user [apuesta]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    if (['bot', 'maquina', 'pc', 'cpu'].includes(normalizar(m.args?.[0] ?? '').trim())) return contraBotC4(m)
    const rival = objetivo(m)
    if (!rival) return m.reply('Desafiá a alguien: c4 @user\nO jugá contra mí: c4 bot [facil|medio|dificil]')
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
      await m.say(desafio('🔴🟡', 'Conecta 4', [['🔴', m.sender], ['🟡', rival]], [linea]), { mentions: [m.sender, rival] })
      const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
      if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Desafío cancelado.')

      let jugadores = [{ jid: m.sender, marca: '🔴' }, { jid: rival, marca: '🟡' }]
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
        jugadores = [{ jid: primero, marca: '🔴' }, { jid: segundo, marca: '🟡' }]
      }
    } finally {
      activos.delete(m.chat)
    }
  }
}
