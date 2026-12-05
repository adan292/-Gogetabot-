// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { azar, identidad, normalizar } from '../../src/util.js'
import { negrita, cursiva, mono, arroba, chica } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { cabecera, elegir, notaTope } from './_juegos.js'
import { analizar, tomar, soltar, anunciarCierre } from './_motor.js'

const PALABRAS = JSON.parse(readFileSync(new URL('../../data/palabras.json', import.meta.url), 'utf8'))

const VIDAS = 7

const ESPERA = 60000

const MULT_DIF = [1, 1, 1.5, 2]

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
  descripcion: 'adiviná la palabra entre todos',
  categoria: 'juegos',
  espera: 10,
  uso: 'ahorcado [facil|medio|dificil]',
  ejecutar: async (m) => {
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
