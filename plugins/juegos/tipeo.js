// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { identidad, normalizar } from '../../src/util.js'
import { arroba, negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { cabecera, pista, seg, elegir, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const PREMIO = 50

const INVISIBLE = '\u200b'

const FRASES = JSON.parse(readFileSync(new URL('../../data/diversion.json', import.meta.url), 'utf8')).tipeo

const limpio = (t) => normalizar(t).replace(/\s+/g, ' ').trim()

export default {
  nombres: ['tipeo', 'escribir'],
  reaccion: '⌨️',
  descripcion: 'carrera de tipeo: gana quien escribe primero la frase',
  categoria: 'juegos',
  espera: 10,
  ejecutar: async (m) => {
    if (!tomar(m, 'Tipeo')) return
    try {
      const frase = elegir(`tipeo:${m.chat}`, FRASES, 20)
      const esperada = limpio(frase)
      await m.reply(`${cabecera('⌨️', 'Tipeo', '⏱ 40 s', `${dinero(PREMIO)} + bonus por velocidad`)}\n\n> ${[...frase].join(INVISIBLE)}\n\n_Escribila exacta. Copiar y pegar no vale 😏_`)
      const inicio = Date.now()
      const r = await sock.waitForMessage((x) => x.chat === m.chat && !x.fromMe && limpio(x.text || '') === esperada, 40000)
      if (!r) return m.say(`⌛ ${negrita('Nadie la escribió a tiempo')}`)
      const segundos = Math.max((Date.now() - inicio) / 1000, 0.5)
      const ppm = Math.round(frase.trim().split(/\s+/).length / (segundos / 60))
      const premio = PREMIO + Math.max(0, 20 - Math.floor(segundos))
      const res = premiar(m.chat, identidad(sock, r.sender), 'tipeo', premio)
      await sock.sendText(m.chat, [
        `🏁 ${negrita(`META  ▸  ${arroba(r.sender)}`)}  en ${seg(segundos * 1000)} s`,
        `> Velocidad ▸ ${ppm} palabras/min  ${pista(ppm, 120)}`,
        `> Premio ▸ ▲ ${dinero(res.pagado)}`,
        notaTope(res, 'Tipeo')
      ].filter(Boolean).join('\n'), { mentions: [r.sender] })
      return anunciarCierre(m.chat, res)
    } finally {
      soltar(m)
    }
  }
}