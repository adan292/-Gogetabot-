// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { dinero } from '../../src/economia.js'
import { premiar } from '../../src/juegos.js'
import { azar, identidad, mezclar, normalizar } from '../../src/util.js'
import { arroba, negrita, mono, chica } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { cabecera, notaTope } from './_juegos.js'
import { tomar, soltar, anunciarCierre } from './_motor.js'

const PALABRAS = JSON.parse(readFileSync(new URL('../../data/palabras.json', import.meta.url), 'utf8'))

const LADO = 12

const CUANTAS = 8

const PREMIO = 45

const SEGUNDOS = 120

const LETRAS = 'abcdefghijklmnñopqrstuvwxyz'

const limpiar = (t) => [...new Set(normalizar(t).replace(/[^a-zñ ]+/g, ' ').split(/\s+/).filter((p) => p.length >= 4))]

const elegibles = () => {
  const porCategoria = new Map()
  for (const p of PALABRAS) {
    if (!/^[a-z]{4,8}$/.test(p.palabra)) continue
    const lista = porCategoria.get(p.categoria) || []
    lista.push(p)
    porCategoria.set(p.categoria, lista)
  }
  const validas = [...porCategoria.entries()].filter(([, l]) => l.length >= CUANTAS)
  return validas.length ? azar(validas) : ['Palabras', PALABRAS.filter((p) => /^[a-z]{4,8}$/.test(p.palabra))]
}

const encaja = (grilla, palabra, f, c, df, dc) => {
  for (let i = 0; i < palabra.length; i++) {
    const x = f + df * i
    const y = c + dc * i
    if (x < 0 || x >= LADO || y < 0 || y >= LADO || (grilla[x][y] && grilla[x][y] !== palabra[i])) return false
  }
  return true
}

const armarGrilla = (palabras) => {
  for (let intento = 0; intento < 12; intento++) {
    const grilla = Array.from({ length: LADO }, () => Array(LADO).fill(null))
    const puestas = []
    for (const palabra of palabras) {
      const dirs = mezclar([[0, 1], [1, 0], [1, 1], [1, -1]])
      let puesta = false
      for (let i = 0; i < 160 && !puesta; i++) {
        const [df, dc] = azar(dirs)
        const f = arranque(df, palabra.length)
        const c = arranque(dc, palabra.length)
        if (!encaja(grilla, palabra, f, c, df, dc)) continue
        for (let j = 0; j < palabra.length; j++) grilla[f + df * j][c + dc * j] = palabra[j]
        puesta = true
      }
      if (puesta) puestas.push(palabra)
    }
    if (puestas.length >= CUANTAS - 2) {
      for (const fila of grilla) for (let i = 0; i < LADO; i++) if (!fila[i]) fila[i] = azar([...LETRAS])
      return { grilla, puestas }
    }
  }
  return null
}

const arranque = (delta, largo) => {
  const margen = LADO - largo
  if (delta > 0) return Math.floor(Math.random() * (margen + 1))
  if (delta < 0) return largo - 1 + Math.floor(Math.random() * (margen + 1))
  return Math.floor(Math.random() * LADO)
}

const dibujar = (grilla) => mono(grilla.map((fila) => fila.map((c) => c.toUpperCase()).join(' ')).join('\n'))

export default {
  nombres: ['sopa', 'sopadeletras'],
  reaccion: '🔡',
  soloGrupo: true,
  descripcion: 'sopa de letras: encontrá las palabras escondidas en la grilla',
  uso: 'sopa',
  categoria: 'juegos',
  espera: 15,
  ejecutar: async (m) => {
    if (!tomar(m, 'Sopa de letras')) return
    try {
      const [categoria, candidatos] = elegibles()
      const seleccion = mezclar(candidatos).slice(0, CUANTAS).map((p) => p.palabra)
      const mesa = armarGrilla(seleccion)
      if (!mesa) return m.reply('No pude armar la sopa ahora, probá de nuevo 🍜')
      const { grilla, puestas } = mesa
      const restantes = new Set(puestas)
      const encontradas = new Map()

      await m.say(`${cabecera('🍜', 'Sopa de letras', `${puestas.length} palabras`, categoria, `⏱ ${Math.round(SEGUNDOS / 60)} min`)}\n${dibujar(grilla)}\n${chica(`Las ${puestas.length} palabras están escondidas en horizontal, vertical y diagonal. Escribí las que encuentres: podés mandar varias en un mismo mensaje y cada una suma. 💰 +${PREMIO} por palabra.`)}`)

      const inicio = Date.now()
      while (restantes.size && Date.now() < inicio + SEGUNDOS * 1000) {
        const r = await sock.waitForMessage((x) => {
          if (x.chat !== m.chat || x.fromMe || !x.text || bot.parse(x.text)) return false
          return limpiar(x.text).some((p) => restantes.has(p))
        }, Math.max(inicio + SEGUNDOS * 1000 - Date.now(), 50))
        if (!r) break

        const id = identidad(sock, r.sender)
        const fila = encontradas.get(id) || { jid: r.sender, id, palabras: [] }
        encontradas.set(id, fila)
        for (const t of limpiar(r.text)) {
          if (!restantes.has(t)) continue
          restantes.delete(t)
          fila.palabras.push(t)
          const res = premiar(m.chat, id, 'sopa', PREMIO)
          await sock.sendText(m.chat, [
            `✅ ${arroba(r.sender)} ${chica('encontró')} ${negrita(t.toUpperCase())}  ${chica(`(${puestas.length - restantes.size}/${puestas.length})`)}`,
            `> ${chica('Premio')} ▸ ▲ ${dinero(res.pagado)}`,
            notaTope(res, 'Sopa de letras')
          ].filter(Boolean).join('\n'), { mentions: [r.sender] })
          await anunciarCierre(m.chat, res)
          if (!restantes.size) break
        }
      }

      if (restantes.size) {
        await m.say(`⌛ ${negrita('Se terminó el tiempo')}\n> ${chica('Quedaban')} ▸ ${[...restantes].map((p) => negrita(p.toUpperCase())).join(', ')}`)
      } else {
        const podio = [...encontradas.values()].sort((a, b) => b.palabras.length - a.palabras.length).slice(0, 3)
        const medallas = ['🥇', '🥈', '🥉']
        await sock.sendText(m.chat, `🏁 ${negrita('Sopa completa!')}\n${podio.map((f, i) => `${medallas[i]} ${arroba(f.jid)}  ${chica(`${f.palabras.length} palabras`)}`).join('\n')}`, { mentions: podio.map((f) => f.jid) })
      }
    } finally {
      soltar(m)
    }
  }
}
