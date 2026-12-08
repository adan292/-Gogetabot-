// Zyrix Bot © Axelix09
import { saldo, dinero } from '../../src/economia.js'
import { objetivo, mismo, identidad, esBot } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { desafio, pedirRevancha, leerApuesta, cerrarPartida, notaTope } from './_juegos.js'
import { anunciarCierre } from './_motor.js'

const PREMIO = 80

const JUGADAS = ['piedra', 'papel', 'tijera']

const EMOJI = { piedra: '✊', papel: '✋', tijera: '✌️' }

const GANA = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' }

const activos = new Set()

const mano = (a, b) => `${EMOJI[a]} ${a}   vs   ${b} ${EMOJI[b]}`

export default {
  nombres: ['ppt', 'piedrapapeltijera', 'rps'],
  reaccion: '✌️',
  soloGrupo: true,
  descripcion: 'piedra, papel o tijera contra alguien (con apuesta opcional y revancha)',
  uso: 'ppt @user [apuesta]',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const rival = objetivo(m)
    if (!rival) return m.reply('Desafiá a alguien: ppt @user 100')
    if (mismo(sock, rival, m.sender)) return m.reply('No podés jugarte la mano contra vos mismo 😅')
    if (esBot(sock, rival)) return m.reply('Conmigo no, yo arbitro 🧑‍⚖️')
    const yo = identidad(sock, m.sender)
    const el = identidad(sock, rival)
    const ap = leerApuesta(m, yo, el)
    if (ap.error) return m.reply(ap.error)
    if (activos.has(m.chat)) return m.reply('Ya hay un desafío en curso en este chat.')
    activos.add(m.chat)

    try {
      const linea = ap.n ? `Apuesta ▸ ${dinero(ap.n)} cada uno` : `Premio ▸ ${dinero(PREMIO)}`
      await m.say(desafio('🎮', 'Piedra, papel o tijera', [['✊', m.sender], ['✌️', rival]], [linea]), { mentions: [m.sender, rival] })
      const resp = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, rival) && /^(si|sí|acepto|no|rechazo)$/i.test((x.text || '').trim()), 30000)
      if (!resp || /^(no|rechazo)$/i.test(resp.text.trim())) return m.say('🙅 Desafío cancelado.')

      for (let vuelta = 0; vuelta <= 4; vuelta++) {
        if (ap.n && (saldo(yo) < ap.n || saldo(el) < ap.n)) {
          await m.say('Alguno se quedó sin monedas, no hay más partidas 🤷')
          break
        }
        await m.say(`▶ *${vuelta ? `Revancha ${vuelta}` : 'Ronda única'}*\n${chica(`Los dos escriban ${JUGADAS.join(', ')} (20 s). Empate = se repite.`)}`)

        const jugadas = new Map()
        const inicio = Date.now()
        for (const quien of [m.sender, rival]) {
          const falta = Math.max(inicio + 20000 - Date.now(), 50)
          const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, quien) && JUGADAS.includes((x.text || '').trim().toLowerCase()), falta)
          if (!r) break
          jugadas.set(identidad(sock, r.sender), r.text.trim().toLowerCase())
        }

        if (jugadas.size < 2) {
          await m.say('⌛ Alguien no jugó a tiempo, se cancela la ronda.')
          break
        }

        const mia = jugadas.get(yo)
        const suya = jugadas.get(el)
        if (mia === suya) {
          await m.say(`${mano(mia, suya)}\n🤝 *Empate*, va de nuevo.`, { mentions: [m.sender, rival] })
          vuelta--
          continue
        }

        const ganaMio = GANA[mia] === suya
        const ganadorJid = ganaMio ? m.sender : rival
        const perdedorJid = ganaMio ? rival : m.sender
        const res = cerrarPartida(m.chat, 'ppt', ganadorJid, perdedorJid, PREMIO, ap.n)
        await sock.sendText(m.chat, [
          `${mano(mia, suya)}`,
          `🏆 ${negrita(`Ganó ${arroba(ganadorJid)}`)}   ▲ ${dinero(res.pagado)}`,
          notaTope(res, 'Piedra, papel o tijera')
        ].filter(Boolean).join('\n'), { mentions: [ganadorJid, perdedorJid] })
        await anunciarCierre(m.chat, res)

        if (vuelta === 4 || !(await pedirRevancha(m.chat, [m.sender, rival]))) break
      }
    } finally {
      activos.delete(m.chat)
    }
  }
}
