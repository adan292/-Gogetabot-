// Zyrix Bot © Axelix09
import { dinero } from '../../src/economia.js'
import { premiar, recordDe, fijarRecord } from '../../src/juegos.js'
import { azar, identidad, mismo, dormir } from '../../src/util.js'
import { negrita, chica, arroba } from '../../src/ui.js'
import { bot, sock, cfg } from '../../src/contexto.js'
import { cabecera, pista, notaTope } from './_juegos.js'
import { anunciarCierre } from './_motor.js'

const EMOJIS = ['🍎', '🚗', '⭐', '🐶', '🎈', '🌙', '🍕', '⚽']

const RONDAS = 6

const POR_RONDA = 20

const jugando = new Set()

export default {
  nombres: ['memoria'],
  reaccion: '🧠',
  descripcion: 'memorizá la secuencia de emojis (cada ronda es más larga)',
  categoria: 'juegos',
  espera: 15,
  ejecutar: async (m) => {
    const id = identidad(sock, m.sender)
    if (jugando.has(id)) return m.reply('Ya estás jugando a la memoria 🧠')
    jugando.add(id)
    try {
      const record = recordDe(m.chat)
      let ganado = 0
      let completadas = 0
      for (let ronda = 1; ronda <= RONDAS; ronda++) {
        const largo = ronda + 2
        const secuencia = Array.from({ length: largo }, () => azar(EMOJIS))
        const progreso = `${pista(ronda - 1, RONDAS, RONDAS)} ronda ${ronda}/${RONDAS}${record ? `  ·  🏆 récord del chat: ${record.valor}` : ''}`
        const mensaje = await m.say(`${cabecera('🧠', 'Memoria', progreso)}\n_Memorizá el orden:_\n\n      ${secuencia.join(' ')}`)
        await dormir(cfg.memoriaMs ?? 1200 + largo * 500)
        await sock.sendEdit(m.chat, mensaje.key, `${cabecera('🧠', 'Memoria', progreso)}\n_Ahora escribí la secuencia en orden (25 s):_\n\n      ${secuencia.map(() => '❓').join(' ')}`).catch(() => {})

        const r = await sock.waitForMessage((x) => x.chat === m.chat && mismo(sock, x.sender, m.sender) && !bot.parse(x.text) && /\p{Extended_Pictographic}/u.test(x.text || ''), 25000)
        const dicho = r ? [...r.text.matchAll(/\p{Extended_Pictographic}/gu)].map((x) => x[0]).join('') : null
        if (dicho !== secuencia.join('')) {
          const res = ganado ? premiar(m.chat, id, 'memoria', ganado) : null
          const nuevo = completadas >= 3 ? fijarRecord(m.chat, completadas, id) : false
          const motivo = r ? `❌ ${negrita('Fallaste')}\n> Era ▸ ${secuencia.join(' ')}` : `⌛ ${negrita('Se acabó el tiempo')}`
          await m.say(`${motivo}\n${res ? `> Te llevás ▸ ▲ ${dinero(res.pagado)} por ${completadas} ronda${completadas > 1 ? 's' : ''}${notaTope(res, 'Memoria') ? `\n${notaTope(res, 'Memoria')}` : ''}` : '> Esta vez no sumaste nada.'}${nuevo ? `\n🏆 ${chica(`Nuevo récord del chat: ${completadas} rondas (${arroba(m.sender)})`)}` : ''}`)
          if (res) await anunciarCierre(m.chat, res)
          return
        }
        ganado += POR_RONDA * ronda
        completadas++
        if (ronda < RONDAS) await m.say(`✅ ${negrita(`Ronda ${ronda} superada`)}  ▸  acumulado ${dinero(ganado)}`)
      }
      const fin = premiar(m.chat, id, 'memoria', ganado)
      const nuevo = fijarRecord(m.chat, completadas, id)
      await m.say(`🏆 ${negrita('MEMORIA PERFECTA')}\n> Te llevás ▸ ▲ ${dinero(fin.pagado)}${notaTope(fin, 'Memoria') ? `\n${notaTope(fin, 'Memoria')}` : ''}${nuevo ? `\n🏆 ${chica(`Nuevo récord del chat: ${completadas} rondas (${arroba(m.sender)})`)}` : ''}`)
      await anunciarCierre(m.chat, fin)
    } finally {
      jugando.delete(id)
    }
  }
}
