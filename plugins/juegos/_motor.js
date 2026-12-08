// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { identidad, normalizar, dormir } from '../../src/util.js'
import { arroba, negrita, chica } from '../../src/ui.js'
import { dinero } from '../../src/economia.js'
import { limites, premiar } from '../../src/juegos.js'
import { cabecera, estrellas, seg, elegir, limpiar, variantes, casi, notaTope, mensajeCierre, mensajeCierreMes } from './_juegos.js'

const NIVELES = { facil: 1, medio: 2, dificil: 3 }
const NOMBRE_NIVEL = { 1: 'fácil', 2: 'medio', 3: 'difícil' }
const MULT_DIF = [1, 1, 1.5, 2]
const MULT_PISTA = [1, 0.7, 0.5, 0.4]
const BONO_SERIE = 40

const rachas = new Map()
const ocupados = new Map()

export const tomar = (m, nombre) => {
  if (ocupados.has(m.chat)) {
    m.reply(`Ya hay un juego en curso en este chat: ${ocupados.get(m.chat)} 🎮`)
    return false
  }
  ocupados.set(m.chat, nombre)
  return true
}

export const soltar = (m) => ocupados.delete(m.chat)

export const analizar = (args = []) => {
  const salida = { rondas: 1, dif: 0, resto: [] }
  for (const a of args) {
    const t = normalizar(a).trim()
    if (/^\d{1,2}$/.test(t)) salida.rondas = Math.min(Math.max(Number(t), 1), limites().rondasMax)
    else if (NIVELES[t]) salida.dif = NIVELES[t]
    else if (t) salida.resto.push(t)
  }
  return salida
}

export const anunciarCierre = async (chat, res) => {
  const c = mensajeCierre(res?.cierre)
  if (c) await sock.sendText(chat, c.texto, { mentions: c.mentions })
  const cm = mensajeCierreMes(res?.cierreMes)
  if (cm) await sock.sendText(chat, cm.texto, { mentions: cm.mentions })
}

const plural = (n, uno, varios) => (n === 1 ? uno : varios)

const ronda = async (m, spec, arg, pool, i, total) => {
  const item = spec.crear ? spec.crear(arg, m.chat) : elegir(`${spec.id}:${m.chat}:${arg.dif}:${arg.resto.join('-')}`, pool, spec.memoria ?? 40)
  const validas = variantes(spec.respuestas(item))
  const lista = [...validas]
  const opciones = spec.opciones ? variantes(spec.opciones(item)) : null
  const pistas = spec.pistas?.(item) ?? []
  const dif = item.dif ?? spec.dif?.(item) ?? 1
  const base = Math.round(spec.premio * (MULT_DIF[dif] ?? 1))
  const ms = (spec.segundos ?? 25) * 1000

  const datos = [total > 1 ? `ronda ${i}/${total}` : null, item.dif ? `${estrellas(item.dif)} ${NOMBRE_NIVEL[item.dif]}` : null, `⏱ ${spec.segundos ?? 25} s`, dinero(base), pistas.length ? '💡 con pistas' : null].filter(Boolean)
  const texto = `${cabecera(spec.icono, spec.nombre, ...datos)}\n\n${spec.enunciado(item)}`
  if (i === 1) await m.reply(texto)
  else await m.say(texto)

  const inicio = Date.now()
  const fin = inicio + ms
  const avisados = new Set()
  const fuera = new Set()
  let reveladas = 0
  let ganador = null

  while (Date.now() < fin) {
    const hayPista = reveladas < pistas.length
    const proxima = hayPista ? inicio + ((reveladas + 1) / (pistas.length + 1)) * ms : fin
    const r = await sock.waitForMessage((x) => {
      if (x.chat !== m.chat || x.fromMe || typeof x.text !== 'string') return false
      if (fuera.has(identidad(sock, x.sender))) return false
      const t = limpiar(x.text)
      return validas.has(t) || Boolean(opciones?.has(t)) || (spec.casi !== false && casi(t, lista))
    }, Math.max(proxima - Date.now(), 50))

    if (!r) {
      if (!hayPista) break
      reveladas++
      await m.say(`💡 ${negrita(`Pista ${reveladas + (spec.pistasPrevias ?? 0)}`)}  ▸  ${pistas[reveladas - 1]}`)
      continue
    }
    const t = limpiar(r.text)
    const quien = identidad(sock, r.sender)
    if (validas.has(t)) {
      ganador = r
      break
    }
    if (opciones?.has(t)) {
      fuera.add(quien)
      await sock.sendText(m.chat, `❌ ${arroba(r.sender)} ${chica('fallaste, quedás afuera de esta ronda.')}`, { mentions: [r.sender] })
    } else if (!avisados.has(quien)) {
      avisados.add(quien)
      await sock.sendText(m.chat, `🔥 ${arroba(r.sender)} ${chica('¡casi! Te falta poco, probá de nuevo.')}`, { mentions: [r.sender] })
    }
  }

  const mostrar = spec.mostrar(item)
  if (!ganador) {
    rachas.delete(m.chat)
    await m.say(`⌛ ${negrita(chica('Se acabó el tiempo'))}\n> ${chica('Era')} ▸ ${mostrar}`)
    return null
  }

  const gastado = Date.now() - inicio
  const quien = identidad(sock, ganador.sender)
  const previa = rachas.get(m.chat)
  const n = previa?.id === quien ? previa.n + 1 : 1
  rachas.set(m.chat, { id: quien, n })
  const bonoRacha = Math.min(0.5, 0.1 * (n - 1))
  const conPistas = Math.round(base * MULT_PISTA[Math.min(reveladas, 3)] * (1 + bonoRacha))
  const bonoVel = gastado < 5000 ? Math.round(base * 0.25) : gastado < 10000 ? Math.round(base * 0.12) : 0
  const res = premiar(m.chat, quien, spec.id, conPistas + bonoVel, { puntos: 1, mult: dif })

  const etiquetas = []
  if (bonoVel) etiquetas.push(`⚡ +${bonoVel} por rapidez`)
  if (n >= 2) etiquetas.push(`🔥 racha x${n}`)
  if (reveladas) etiquetas.push(`💡 ${reveladas} ${plural(reveladas, 'pista', 'pistas')}`)
  if (dif > 1) etiquetas.push(`${estrellas(dif)} dificultad`)
  const lineas = [
    `⚡ ${negrita(`${arroba(ganador.sender)} ${chica('la clavó')}`)}  ${chica(`en ${seg(gastado)} s`)}`,
    `> ${chica('Respuesta')} ▸ ${mostrar}`,
    `> ${chica('Premio')} ▸ ▲ ${dinero(res.pagado)}`,
    etiquetas.length ? `> ${chica(etiquetas.join('  ·  '))}` : '',
    notaTope(res, spec.nombre)
  ].filter(Boolean)
  await sock.sendText(m.chat, lineas.join('\n'), { mentions: [ganador.sender] })
  await anunciarCierre(m.chat, res)
  return { id: quien, jid: ganador.sender, monedas: res.pagado }
}

export const jugar = async (m, spec) => {
  const arg = analizar(m.args)
  let pool = spec.items || null
  if (pool) {
    if (arg.dif) pool = pool.filter((x) => (x.dif ?? 1) === arg.dif)
    if (spec.filtro) pool = pool.filter((x) => spec.filtro(x, arg.resto))
    if (!pool.length) return m.reply(spec.vacio ? spec.vacio(arg) : 'No tengo de ese tipo todavía 🤷')
  }
  if (!tomar(m, spec.nombre)) return

  try {
    const total = arg.rondas
    const marcador = new Map()
    let sinGanar = 0
    for (let i = 1; i <= total; i++) {
      const g = await ronda(m, spec, arg, pool, i, total)
      if (g) {
        sinGanar = 0
        const f = marcador.get(g.id) || { id: g.id, jid: g.jid, aciertos: 0, monedas: 0 }
        f.aciertos++
        f.monedas += g.monedas
        marcador.set(g.id, f)
      } else if (total > 1 && ++sinGanar >= 2) {
        await m.say('😴 Nadie contesta más, corto la serie.')
        break
      }
      if (i < total) await dormir(2500)
    }
    if (total > 1) await cierreSerie(m, spec, total, marcador)
  } finally {
    soltar(m)
  }
}

const cierreSerie = async (m, spec, total, marcador) => {
  const orden = [...marcador.values()].sort((a, b) => b.aciertos - a.aciertos || b.monedas - a.monedas)
  if (!orden.length) return m.say(`🏁 ${negrita('Serie terminada')}\n${chica('Nadie sumó puntos.')}`)
  const medallas = ['🥇', '🥈', '🥉']
  const filas = orden.slice(0, 5).map((f, i) => `${medallas[i] || `${i + 1}.`} ${arroba(f.jid)}  ${chica(`${f.aciertos} ${plural(f.aciertos, 'acierto', 'aciertos')}`)}  ▲ ${dinero(f.monedas)}`)
  const lider = orden[0]
  const claro = orden.length === 1 || lider.aciertos > orden[1].aciertos
  const lineas = [`🏁 ${negrita('Serie terminada')}  ▸  ${chica(spec.nombre)}`, '', ...filas]
  let res = null
  if (claro && total >= 3) {
    res = premiar(m.chat, lider.id, `${spec.id}-serie`, BONO_SERIE, { puntos: 3, victoria: true })
    lineas.push('', `🎁 ${chica('Bonus por ganar la serie')} ${arroba(lider.jid)}  ▲ ${dinero(res.pagado)}`)
  }
  await sock.sendText(m.chat, lineas.join('\n'), { mentions: orden.slice(0, 5).map((f) => f.jid) })
  if (res) await anunciarCierre(m.chat, res)
}
