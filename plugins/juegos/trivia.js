// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { cobrar, sumar, saldo, dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { identidad, normalizar, esBot, dormir } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { cabecera, variantes, elegir, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const TRIVIA = JSON.parse(readFileSync(new URL('../../data/trivia.json', import.meta.url), 'utf8'))

const CATEGORIAS = [...new Set(TRIVIA.map((q) => q.cat))]

const NUMEROS = ['1️⃣', '2️⃣', '3️⃣']

const PREMIO = 45

const SEGUNDOS = 25

const categoriaDe = (resto) => CATEGORIAS.find((c) => resto.some((t) => c.startsWith(t.slice(0, 4)) && t.length >= 3))

const apuestaDe = (args) => {
  const bruto = args.map(String).find((a) => /^\d{2,7}$/.test(a) && Number(a) > 10)
  return bruto ? Number(bruto) : 0
}

export default {
  nombres: ['trivia'],
  reaccion: '❓',
  descripcion: 'preguntas de trivia por categoría (opcional: pozo con apuesta)',
  uso: 'trivia [rondas] [categoria] [apuesta]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const rondas = Math.min(Math.max(Number((m.args || []).find((a) => /^\d{1,2}$/.test(a))) || 5, 1), 10)
    const apuesta = apuestaDe(m.args)
    const categoria = categoriaDe((m.args || []).map((a) => normalizar(a)))
    const lista = categoria ? TRIVIA.filter((q) => q.cat === categoria) : TRIVIA
    if (!lista.length) return m.reply(`No tengo preguntas de esa categoría 🤔\nCategorías: ${CATEGORIAS.join(', ')}`)
    if (apuesta && apuesta < 15) return m.reply('La apuesta mínima es 15.')
    if (apuesta && apuesta > saldo(identidad(sock, m.sender))) return m.reply(`No te alcanza. Tenés ${dinero(saldo(identidad(sock, m.sender)))}.`)

    if (!tomar(m, 'Trivia')) return
    const chat = m.chat
    const marcador = new Map()
    const entraron = new Set()
    const fuera = new Set()
    let pot = 0
    let sinGanar = 0

    try {
      await m.say(`${cabecera('🧠', 'Trivia', categoria ?? 'mixtas', `${rondas} rondas`, apuesta ? `pozo con ${dinero(apuesta)} de entrada` : 'premio por acierto')}\n${chica('Respondé con el número o el texto de la opción. Cada uno paga la entrada la primera vez que responde.')}`)

      for (let i = 1; i <= rondas; i++) {
        const q = elegir(`trivia:${chat}:${categoria ?? 'todas'}`, lista)
        const correcta = variantes([q.o[q.c]])
        const opciones = variantes(q.o.filter((_, j) => j !== q.c))
        const texto = [
          cabecera('🧠', 'Trivia', `ronda ${i}/${rondas}`, q.cat, `⏱ ${SEGUNDOS} s`, apuesta ? `🪙 pozo ${dinero(pot)}` : dinero(PREMIO)),
          '',
          negrita(q.p),
          '',
          ...q.o.map((o, j) => `${NUMEROS[j]} ${o}`)
        ].join('\n')
        await m.say(texto)

        const inicio = Date.now()
        let ganador = null
        while (Date.now() < inicio + SEGUNDOS * 1000) {
          const r = await sock.waitForMessage((x) => {
            if (x.chat !== chat || x.fromMe || !x.text || bot.parse(x.text)) return false
            const id = identidad(sock, x.sender)
            if (fuera.has(id) || esBot(sock, x.sender)) return false
            const t = normalizar(x.text).replace(/[^a-z0-9]+/g, ' ').trim()
            if (!t) return false
            return correcta.has(t) || opciones.has(t)
          }, Math.max(inicio + SEGUNDOS * 1000 - Date.now(), 50))

          if (!r) break
          const id = identidad(sock, r.sender)
          if (apuesta && !entraron.has(id)) {
            if (!cobrar(id, apuesta)) {
              fuera.add(id)
              await sock.sendText(chat, `💸 ${arroba(r.sender)} ${chica('no tiene la entrada, queda afuera.')}`, { mentions: [r.sender] })
              continue
            }
            entraron.add(id)
            pot += apuesta
          }
          const t = normalizar(r.text).replace(/[^a-z0-9]+/g, ' ').trim()
          if (!correcta.has(t)) {
            fuera.add(id)
            await sock.sendText(chat, `❌ ${arroba(r.sender)} ${chica('falló, queda afuera de esta ronda.')}`, { mentions: [r.sender] })
            continue
          }
          ganador = r
          break
        }

        if (!ganador) {
          await m.say(`⌛ ${chica('Se acabó el tiempo')}\n> ${chica('La respuesta era')} ▸ ${negrita(q.o[q.c])}`)
          if (++sinGanar >= 2) {
            await m.say('😴 Nadie contesta más, corto la trivia.')
            break
          }
          await dormir(2000)
          continue
        }
        sinGanar = 0

        const id = identidad(sock, ganador.sender)
        const fila = marcador.get(id) || { id, jid: ganador.sender, aciertos: 0 }
        fila.aciertos++
        marcador.set(id, fila)

        if (apuesta) {
          await sock.sendText(chat, `✅ ${arroba(ganador.sender)} ${chica('acertó')}  ${chica(`(${fila.aciertos} de ${i})`)}\n> 🪙 Pozo ▸ ${dinero(pot)}`, { mentions: [ganador.sender] })
        } else {
          const res = premiar(chat, id, 'trivia', PREMIO)
          await sock.sendText(chat, [
            `✅ ${arroba(ganador.sender)} ${chica('acertó')}  ${chica(`(${fila.aciertos} de ${i})`)}`,
            `> ${chica('Premio')} ▸ ▲ ${dinero(res.pagado)}`,
            notaTope(res, 'Trivia')
          ].filter(Boolean).join('\n'), { mentions: [ganador.sender] })
          await anunciarCierre(chat, res)
        }
        await dormir(2000)
      }

      if (apuesta) {
        const orden = [...marcador.values()].sort((a, b) => b.aciertos - a.aciertos)
        if (!orden.length) {
          for (const id of entraron) sumar(id, apuesta)
          await m.say('🤷 Nadie acertó nada, devuelvo las entradas.')
        } else if (orden.length === 1) {
          const f = orden[0]
          sumar(f.id, pot)
          const res = premiar(chat, f.id, 'trivia', 0, { puntos: 3, victoria: true })
          await sock.sendText(chat, `🏆 ${negrita('Ganó la trivia')} ${arroba(f.jid)}\n> Se lleva el pozo ▸ ▲ ${dinero(pot)}`, { mentions: [f.jid] })
          await anunciarCierre(chat, res)
        } else {
          const top = orden.filter((f) => f.aciertos === orden[0].aciertos)
          const parte = Math.floor(pot / top.length)
          for (const f of top) sumar(f.id, parte)
          await sock.sendText(chat, `🏆 ${negrita('Trivia terminada')}\n${top.map((f) => `> ${arroba(f.jid)}  ${chica(`${f.aciertos} aciertos`)}  ▲ ${dinero(parte)}`).join('\n')}`, { mentions: top.map((f) => f.jid) })
        }
      } else if (marcador.size) {
        const orden = [...marcador.values()].sort((a, b) => b.aciertos - a.aciertos).slice(0, 3)
        const medallas = ['🥇', '🥈', '🥉']
        await sock.sendText(chat, `🏁 ${negrita('Trivia terminada')}\n${orden.map((f, i) => `${medallas[i]} ${arroba(f.jid)}  ${chica(`${f.aciertos} aciertos`)}`).join('\n')}`, { mentions: orden.map((f) => f.jid) })
      }
    } finally {
      soltar(m)
    }
  }
}
