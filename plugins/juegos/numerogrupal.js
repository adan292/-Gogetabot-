// Zyrix Bot © Axelix09
import { entero } from '../../src/util.js'
import { arroba, chica } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { sock } from '../../src/contexto.js'
import { identidad } from '../../src/util.js'
import { premiar } from '../../src/juegos.js'
import { cabecera, acierto, sinGanador, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const PREMIO = 80
const MINIMO = 30
const POR_INTENTO = 3
const TIEMPO = 60000

export default {
  nombres: ['numerogrupal', 'adivinagrupal'],
  reaccion: '🔢',
  descripcion: 'adiviná entre todos el número del 1 al 100 (más alto / más bajo)',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    if (!tomar(m, 'Adiviná el número')) return
    try {
      const secreto = entero(1, 100)
      let min = 1
      let max = 100
      let intentos = 0
      const probados = new Set()
      await m.reply(`${cabecera('🔢', 'Número', '1 al 100', '⏱ 60 s', dinero(PREMIO))}\n\n_Pensé un número. Escriban el que crean y les digo si es más alto o más bajo._\n_Cuantos más intentos, menos premio._`)
      const inicio = Date.now()
      const fin = inicio + TIEMPO
      while (Date.now() < fin) {
        const r = await sock.waitForMessage((x) => {
          if (x.chat !== m.chat || x.fromMe || typeof x.text !== 'string') return false
          const t = x.text.trim()
          return /^\d{1,3}$/.test(t) && Number(t) >= 1 && Number(t) <= 100 && !probados.has(Number(t))
        }, Math.max(fin - Date.now(), 50))
        if (!r) break
        const n = Number(r.text.trim())
        probados.add(n)
        intentos++
        if (n === secreto) {
          const premio = Math.max(MINIMO, PREMIO - (intentos - 1) * POR_INTENTO)
          const res = premiar(m.chat, identidad(sock, r.sender), 'numero', premio)
          await sock.sendText(m.chat, [acierto(r.sender, `${secreto} (en ${intentos} ${intentos === 1 ? 'intento' : 'intentos'})`, res.pagado, Date.now() - inicio), notaTope(res, 'Número')].filter(Boolean).join('\n'), { mentions: [r.sender] })
          return anunciarCierre(m.chat, res)
        }
        if (n < secreto) min = Math.max(min, n + 1)
        else max = Math.min(max, n - 1)
        await sock.sendText(m.chat, `${arroba(r.sender)}  ${n}  ▸  ${n < secreto ? '⬆️ más alto' : '⬇️ más bajo'}  ${chica(`(entre ${min} y ${max})`)}`, { mentions: [r.sender] })
      }
      return m.say(sinGanador(secreto))
    } finally {
      soltar(m)
    }
  }
}
