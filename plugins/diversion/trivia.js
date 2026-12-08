// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { mezclar, identidad } from '../../src/util.js'
import { negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { elegir, notaTope } from '../juegos/_juegos.js'
import { analizar, anunciarCierre } from '../juegos/_motor.js'

const PREMIO_TRIVIA = 50
const BONO_PERFECTA = 40

const PREGUNTAS = JSON.parse(readFileSync(new URL('../../data/trivia.json', import.meta.url), 'utf8'))

const CATEGORIAS = { ciencia: 'Ciencia y naturaleza', geografia: 'Geografía', historia: 'Historia', deportes: 'Deportes', cultura: 'Arte y cultura', tecnologia: 'Tecnología y juegos', curiosidades: 'Curiosidades' }

const jugando = new Set()

export default {
  nombres: ['trivialibre', 'triviafacil'],
  reaccion: '❓',
  descripcion: 'preguntas de cultura general sin apuesta (por categoría y en rondas)',
  uso: 'trivialibre [rondas] [ciencia|geografia|historia|deportes|cultura|tecnologia|curiosidades]',
  categoria: 'diversion',
  espera: 8,
  ejecutar: async (m) => {
    const id = identidad(m.sock, m.sender)
    if (jugando.has(id)) return m.reply(chica('Ya tenés una trivia en curso 🧠'))
    const arg = analizar(m.args)
    const cat = arg.resto[0]
    if (cat && !CATEGORIAS[cat]) return m.reply(`No conozco esa categoría. Probá: ${Object.keys(CATEGORIAS).join(', ')}.`)
    const pool = cat ? PREGUNTAS.filter((q) => q.cat === cat) : PREGUNTAS
    jugando.add(id)
    try {
      let aciertos = 0
      let monedas = 0
      let jugadas = 0
      for (let i = 1; i <= arg.rondas; i++) {
        const q = elegir(`trivia:${m.chat}:${cat || '*'}`, pool, 30)
        const opciones = mezclar(q.o.map((texto, k) => ({ texto, ok: k === q.c })))
        const lista = opciones.map((o, k) => `${k + 1}️⃣ ${chica(o.texto)}`).join('\n')
        const titulo = `🧠 ${negrita(fuenteTitulo('Trivia'))}  ${chica(`· ${CATEGORIAS[q.cat]}${arg.rondas > 1 ? ` · ${i}/${arg.rondas}` : ''}`)}`
        const resp = await m.ask(`${titulo}\n\n${chica(q.p)}\n\n${lista}\n\n_${chica('Respondé con el número (20 s)')}_`, { timeout: 20000 })
        if (!resp) {
          await m.reply(`⌛ ${chica('Se acabó el tiempo.')}`)
          break
        }
        jugadas++
        const texto = String(resp.text || '').trim()
        const elegida = /^[1-4]$/.test(texto) ? opciones[Number(texto) - 1] : undefined
        const correcta = opciones.find((o) => o.ok).texto
        if (elegida?.ok) {
          const res = premiar(m.chat, id, 'trivia', PREMIO_TRIVIA)
          aciertos++
          monedas += res.pagado
          await m.reply([`✅ ${chica('¡Correcto!')} 🎉 +${dinero(res.pagado)}`, notaTope(res, 'Trivia')].filter(Boolean).join('\n'))
          await anunciarCierre(m.chat, res)
        } else {
          await m.reply(`❌ ${chica('Incorrecto. Era:')} ${negrita(correcta)}`)
        }
      }
      if (arg.rondas > 1 && jugadas) {
        const perfecta = aciertos === arg.rondas && arg.rondas >= 3
        const bono = perfecta ? premiar(m.chat, id, 'trivia-serie', BONO_PERFECTA, { puntos: 3, victoria: true }) : null
        await m.reply(`🏁 ${negrita('Fin de la trivia')}\n> Aciertos ▸ ${aciertos}/${arg.rondas}\n> Ganaste ▸ ▲ ${dinero(monedas + (bono?.pagado || 0))}${perfecta ? `\n🎁 ${chica('¡Serie perfecta! Bonus incluido.')}` : ''}`)
        if (bono) await anunciarCierre(m.chat, bono)
      }
    } finally {
      jugando.delete(id)
    }
  }
}
