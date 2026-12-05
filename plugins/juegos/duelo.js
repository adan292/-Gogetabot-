// Zyrix Bot © Axelix09
import { sumar, saldo, dinero } from '../../src/economia.js'
import { objetivo, mismo, identidad, entero, cantidad, esBot } from '../../src/util.js'
import { arroba, negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { desafio, pista, pedirRevancha } from './_juegos.js'
import { premiar } from '../../src/juegos.js'
import { anunciarCierre } from './_motor.js'

const activos = new Set()

export default {
  nombres: ['duelo', 'duel'],
  soloGrupo: true,
  descripcion: 'duelo de dados apostando monedas (con revancha)',
  uso: 'duelo @user 100',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const rival = objetivo(m)
    if (!rival) return m.reply('Uso: duelo @user 100')
    if (mismo(sock, rival, m.sender)) return m.reply('Duelearte con vos mismo no tiene gracia 🙃')
    if (esBot(sock, rival)) return m.reply('Conmigo no 😅')
    if (!m.mentions?.length && !m.quoted && m.args.length < 2) return m.reply('Uso: duelo @user 100')
    const yo = identidad(sock, m.sender)
    const el = identidad(sock, rival)
    const argsMonto = !m.mentions?.length && !m.quoted ? m.args.slice(1) : m.args
    const bruto = argsMonto.find((a) => !a.startsWith('@'))
    const n = cantidad(bruto, saldo(yo))
    if (n < 10) return m.reply('Uso: duelo @user 100\n_La apuesta mínima es 10._')
    if (n > saldo(yo)) return m.reply(`No te alcanza. Tenés ${dinero(saldo(yo))}.`)
    if (n > saldo(el)) return m.reply('Tu rival no tiene tantas monedas 😅')
    if (activos.has(m.chat)) return m.reply('Ya hay un duelo en curso en este chat.')

    activos.add(m.chat)
    try {
      await m.say(desafio('⚔️', 'Duelo', [['🥊', m.sender], ['🥊', rival]], [`En juego ▸ ${dinero(n)} cada uno`, 'Gana el dado más alto (1 al 100)']), { mentions: [m.sender, rival] })
      const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
      if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Duelo cancelado.')
      for (let vuelta = 0; vuelta <= 4; vuelta++) {
        if (saldo(yo) < n || saldo(el) < n) {
          await m.say('Alguno se quedó sin monedas, se cancela 🤷')
          break
        }
        let a = 0
        let b = 0
        for (let i = 0; i < 10 && a === b; i++) {
          a = entero(1, 100)
          b = entero(1, 100)
        }
        const tiros = `⚔️ ${negrita(vuelta ? `REVANCHA ${vuelta}` : 'DUELO')}  ▸  ${dinero(n)}\n${arroba(m.sender)}   🎲 ${negrita(a)}\n> ${pista(a)}\n${arroba(rival)}   🎲 ${negrita(b)}\n> ${pista(b)}`
        if (a === b) {
          await m.say(`${tiros}\n\n🤝 ${negrita('Empate')}, no se mueve nada.`, { mentions: [m.sender, rival] })
        } else {
          const gana = a > b ? { jid: m.sender, id: yo, otro: el } : { jid: rival, id: el, otro: yo }
          sumar(gana.id, n)
          sumar(gana.otro, -n)
          await m.say(`${tiros}\n\n🏆 ${negrita(`Ganó ${arroba(gana.jid)}`)}   ▲ ${dinero(n)}`, { mentions: [m.sender, rival] })
          await anunciarCierre(m.chat, premiar(m.chat, gana.id, 'duelo', 0, { puntos: 2, victoria: true }))
        }
        if (vuelta === 4 || !(await pedirRevancha(m.chat, [m.sender, rival]))) break
      }
    } finally {
      activos.delete(m.chat)
    }
  }
}