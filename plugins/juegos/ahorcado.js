// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { dinero, saldo } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { azar, identidad, normalizar, objetivo, mismo, esBot } from '../../src/util.js'
import { negrita, cursiva, mono, arroba, chica } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { cabecera, elegir, notaTope, desafio, cerrarPartida, venceTiempo, pedirRevancha } from './_juegos.js'
import { analizar, tomar, soltar, anunciarCierre } from './_motor.js'

const PALABRAS = JSON.parse(readFileSync(new URL('../../data/palabras.json', import.meta.url), 'utf8'))

const VIDAS = 7

const ESPERA = 60000

const MULT_DIF = [1, 1, 1.5, 2]

const PREMIO_DUELO = 100

const textoApuesta = (res) => `▲ ${dinero(res.pagado)}${res.apuesta ? ' (apuesta)' : ''}`

const rondaDuelo = async (m, jugadores, apuesta, lista, clave) => {
  const { palabra, categoria } = elegir(clave, lista, 50)
  const usadas = new Set()
  let vidas = VIDAS
  let turno = 0
  await m.say(`${tablero(palabra, categoria, usadas, vidas)}\n▶ Turno de ${arroba(jugadores[0].jid)} ${chica('una letra por turno, si acertás seguís.')}`, { mentions: [jugadores[0].jid] })

  for (;;) {
    const actual = jugadores[turno]
    const otro = jugadores[1 - turno]
    const r = await sock.waitForMessage((x) => {
      if (x.chat !== m.chat || !x.text) return false
      if (!mismo(sock, x.sender, actual.jid)) return false
      const t = normalizar(x.text).trim()
      if (bot.parse(x.text)) return false
      return /^[a-z]$/.test(t) ? !usadas.has(t) : t.length === palabra.length && /^[a-z]+$/.test(t)
    }, ESPERA)
    if (!r) {
      const res = cerrarPartida(m.chat, 'ahorcado', otro.jid, actual.jid, PREMIO_DUELO, apuesta)
      await sock.sendText(m.chat, [venceTiempo(actual.jid, otro.jid, res.pagado), notaTope(res, 'Ahorcado')].filter(Boolean).join('\n'), { mentions: [actual.jid, otro.jid] })
      return anunciarCierre(m.chat, res)
    }
    const t = normalizar(r.text).trim()
    if (t.length === 1) usadas.add(t)
    const completo = t === palabra || [...palabra].every((c) => usadas.has(c))
    const fallo = t !== palabra && !palabra.includes(t)
    if (completo) {
      const res = cerrarPartida(m.chat, 'ahorcado', actual.jid, otro.jid, PREMIO_DUELO, apuesta)
      await sock.sendText(m.chat, [`${horca(VIDAS - vidas)}\n🎉 ${negrita(palabra.toUpperCase())}\n🏆 ${chica('Lo resolvió')} ${arroba(actual.jid)}   ${textoApuesta(res)}`, notaTope(res, 'Ahorcado')].filter(Boolean).join('\n'), { mentions: [actual.jid, otro.jid] })
      return anunciarCierre(m.chat, res)
    }
    if (fallo) vidas--
    if (vidas <= 0) {
      const res = cerrarPartida(m.chat, 'ahorcado', otro.jid, actual.jid, PREMIO_DUELO, apuesta)
      await sock.sendText(m.chat, `${horca(VIDAS)}\n💀 ${negrita('SE COLGARON')}\n> Era ▸ ${negrita(palabra.toUpperCase())}\n🏆 ${chica('Gana')} ${arroba(otro.jid)}   ${textoApuesta(res)}`, { mentions: [actual.jid, otro.jid] })
      return anunciarCierre(m.chat, res)
    }
    if (fallo) turno = 1 - turno
    await m.say(`${tablero(palabra, categoria, usadas, vidas)}\n▶ Turno de ${arroba(jugadores[turno].jid)}`, { mentions: [jugadores[turno].jid] })
  }
}

const dueloAhorcado = async (m, rival) => {
  if (!tomar(m, 'Ahorcado')) return
  const yo = identidad(sock, m.sender)
  const el = identidad(sock, rival)
  const idx = (m.args || []).findIndex((a) => /^\d{2,7}$/.test(a))
  const apuesta = idx >= 0 ? Number(m.args[idx]) : 0
  const resto = (m.args || []).filter((_, i) => i !== idx)
  const arg = analizar(resto)
  const lista = arg.dif ? PALABRAS.filter((p) => p.dif === arg.dif) : PALABRAS
  if (!lista.length) return m.reply('No tengo palabras de ese nivel 🤷')
  if (apuesta && apuesta < 10) return m.reply('La apuesta mínima es 10.')
  if (apuesta && (apuesta > saldo(yo) || apuesta > saldo(el))) return m.reply('Alguno de los dos no tiene tantas monedas 😅')

  try {
    const linea = apuesta ? `Apuesta ▸ ${dinero(apuesta)} cada uno` : `Premio ▸ ${dinero(PREMIO_DUELO)}`
    await m.say(desafio('🫡', 'Ahorcado 1 vs 1', [['🫡', m.sender], ['🫡', rival]], [linea, arg.dif ? `Dificultad ▸ ${arg.dif}` : null].filter(Boolean)), { mentions: [m.sender, rival] })
    const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
    if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Desafío cancelado.')

    let jugadores = [{ jid: m.sender }, { jid: rival }]
    for (let vuelta = 0; vuelta <= 4; vuelta++) {
      if (apuesta && (saldo(yo) < apuesta || saldo(el) < apuesta)) {
        await m.say('Alguno se quedó sin monedas, no hay más partidas 🤷')
        break
      }
      await rondaDuelo(m, jugadores, apuesta, lista, `ahorcado1v1:${m.chat}:${arg.dif ?? 0}:${vuelta}`)
      if (vuelta === 4 || !(await pedirRevancha(m.chat, [m.sender, rival]))) break
      const primero = m.sender
      jugadores = [{ jid: primero }, { jid: primero === m.sender ? rival : m.sender }]
    }
  } finally {
    soltar(m)
  }
}

const horca = (errores) => {
  const cabeza = errores >= 7 ? 'X' : errores >= 1 ? 'O' : ' '
  const tronco = errores >= 2 ? '│' : ' '
  const brazoIzquierdo = errores >= 3 ? '/' : ' '
  const brazoDerecho = errores >= 4 ? '\\' : ' '
  const piernaIzquierda = errores >= 5 ? '/' : ' '
  const piernaDerecha = errores >= 6 ? '\\' : ' '
  return mono(['  ┌───┐', `  │   ${cabeza}`, `  │  ${brazoIzquierdo}${tronco}${brazoDerecho}`, `  │  ${piernaIzquierda} ${piernaDerecha}`, '──┴──'].join('\n'))
}

const tablero = (palabra, categoria, usadas, vidas) => {
  const visible = [...palabra].map((c) => (usadas.has(c) ? c.toUpperCase() : '_')).join(' ')
  const aciertos = [...usadas].filter((c) => palabra.includes(c)).join(' ').toUpperCase()
  const falladas = [...usadas].filter((c) => !palabra.includes(c)).join(' ').toUpperCase()
  return [
    cabecera('🪢', 'Ahorcado', categoria, `${palabra.length} letras`),
    horca(VIDAS - vidas),
    mono(visible),
    `${'❤️'.repeat(vidas)}${'🖤'.repeat(VIDAS - vidas)}`,
    `✅ ${aciertos || '—'}     ❌ ${falladas || '—'}`
  ].join('\n')
}

export default {
  nombres: ['ahorcado', 'hangman'],
  reaccion: '🔤',
  descripcion: 'adiviná la palabra entre todos o desafiá a alguien 1 vs 1',
  categoria: 'juegos',
  espera: 10,
  uso: 'ahorcado [rondas] [facil|medio|dificil] · ahorcado @user [apuesta]',
  ejecutar: async (m) => {
    const rival = objetivo(m)
    if (rival && !esBot(sock, rival) && !mismo(sock, rival, m.sender)) return dueloAhorcado(m, rival)
    const arg = analizar(m.args)
    const lista = arg.dif ? PALABRAS.filter((p) => p.dif === arg.dif) : PALABRAS
    if (!lista.length) return m.reply('No tengo palabras de ese nivel 🤷')
    if (!tomar(m, 'Ahorcado')) return
    try {
      const { palabra, categoria, dif } = elegir(`ahorcado:${m.chat}:${arg.dif}`, lista, 50)
      const usadas = new Set()
      let vidas = VIDAS
      let pistas = 0
      await m.reply(`${tablero(palabra, categoria, usadas, vidas)}\n${cursiva('Escriban una letra o la palabra completa. Con "pista" revelan una letra y pierden una vida.')}`)

      for (;;) {
        const r = await sock.waitForMessage((x) => {
          if (x.chat !== m.chat || x.fromMe || !x.text) return false
          const t = normalizar(x.text).trim()
          if (bot.parse(x.text)) return false
          if (t === 'pista' && palabra !== 'pista') return true
          return /^[a-z]$/.test(t) ? !usadas.has(t) : t.length === palabra.length && /^[a-z]+$/.test(t)
        }, ESPERA)
        if (!r) return m.say(`⌛ ${negrita('Se acabó el tiempo')}\n> Era ▸ ${negrita(palabra.toUpperCase())}`)

        const t = normalizar(r.text).trim()
        let completa = false
        if (t === 'pista' && palabra !== 'pista') {
          const ocultas = [...new Set(palabra)].filter((c) => !usadas.has(c))
          if (vidas <= 1 || ocultas.length <= 1) {
            await m.say(`🙅 ${chica('Ya no queda margen para una pista.')}`)
            continue
          }
          usadas.add(azar(ocultas))
          vidas--
          pistas++
          completa = [...palabra].every((c) => usadas.has(c))
        } else if (t.length === 1) {
          usadas.add(t)
          if (!palabra.includes(t)) vidas--
          completa = [...palabra].every((c) => usadas.has(c))
        } else if (t === palabra) {
          completa = true
        } else {
          vidas--
        }

        if (completa) {
          const base = Math.max(15, 40 + vidas * 10 - pistas * 10)
          const res = premiar(m.chat, identidad(sock, r.sender), 'ahorcado', Math.round(base * (MULT_DIF[dif] ?? 1)))
          await sock.sendText(m.chat, [`🎉 ${negrita(palabra.toUpperCase())}`, `> Lo resolvió ▸ ${arroba(r.sender)}`, `> Vidas que sobraron ▸ ${vidas}${pistas ? `  ·  pistas ▸ ${pistas}` : ''}`, `> Premio ▸ ▲ ${dinero(res.pagado)}`, notaTope(res, 'Ahorcado')].filter(Boolean).join('\n'), { mentions: [r.sender] })
          return anunciarCierre(m.chat, res)
        }
        if (vidas <= 0) return m.say(`${horca(VIDAS)}\n💀 ${negrita('PERDIERON')}\n> Era ▸ ${negrita(palabra.toUpperCase())}`)
        await m.say(tablero(palabra, categoria, usadas, vidas))
      }
    } finally {
      soltar(m)
    }
  }
}
