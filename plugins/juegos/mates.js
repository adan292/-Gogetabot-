// Zyrix Bot © Axelix09
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { entero, identidad, normalizar } from '../../src/util.js'
import { mono } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera, estrellas, acierto, sinGanador, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const NIVELES = {
  facil: { premio: 20, segundos: 20, generar: () => {
    const a = entero(2, 50)
    const b = entero(2, 50)
    return Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${a + b} - ${b}`, a]
  } },
  medio: { premio: 40, segundos: 25, generar: () => {
    const a = entero(3, 12)
    const b = entero(3, 12)
    const c = entero(1, 60)
    return [`${a} × ${b} + ${c}`, a * b + c]
  } },
  dificil: { premio: 80, segundos: 30, generar: () => {
    const a = entero(12, 40)
    const b = entero(6, 25)
    const c = entero(10, 200)
    return [`${a} × ${b} - ${c}`, a * b - c]
  } }
}

const DIFICULTAD = { facil: 1, medio: 2, dificil: 3 }

const NOMBRE_NIVEL = { facil: 'fácil', medio: 'medio', dificil: 'difícil' }

const pizarra = (cuenta) => {
  const ancho = Math.max(cuenta.length + 6, 16)
  const centrada = cuenta.padStart(Math.floor((ancho + cuenta.length) / 2)).padEnd(ancho)
  return mono([`┌${'─'.repeat(ancho)}┐`, `│${centrada}│`, `└${'─'.repeat(ancho)}┘`].join('\n'))
}

export default {
  nombres: ['mates', 'math'],
  reaccion: '➗',
  descripcion: 'carrera de cuentas: el más rápido gana',
  uso: 'mates facil|medio|dificil',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    const entrada = normalizar(m.args[0]).trim()
    const nivel = NIVELES[entrada] ? entrada : 'facil'
    if (!tomar(m, 'Mates')) return
    try {
      const { premio, segundos, generar } = NIVELES[nivel]
      const [cuenta, resultado] = generar()
      await m.reply(`${cabecera('🧮', 'Mates', `${estrellas(DIFICULTAD[nivel])} ${NOMBRE_NIVEL[nivel]}`, `⏱ ${segundos} s`, dinero(premio))}\n${pizarra(cuenta)}\n_¿Cuánto da? El más rápido gana._`)
      const inicio = Date.now()
      const r = await sock.waitForMessage((x) => x.chat === m.chat && !x.fromMe && (x.text || '').trim() === String(resultado), segundos * 1000)
      if (!r) return m.say(sinGanador(resultado))
      const res = premiar(m.chat, identidad(sock, r.sender), 'mates', premio)
      await sock.sendText(m.chat, [acierto(r.sender, resultado, res.pagado, Date.now() - inicio), notaTope(res, 'Mates')].filter(Boolean).join('\n'), { mentions: [r.sender] })
      return anunciarCierre(m.chat, res)
    } finally {
      soltar(m)
    }
  }
}