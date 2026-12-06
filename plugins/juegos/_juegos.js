// Zyrix Bot © Axelix09
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { dinero, saldo, sumar } from '../../src/economia.js'
import { azar, normalizar, mismo, identidad } from '../../src/util.js'
import { sock } from '../../src/contexto.js'
import { recordar, premiar } from '../../src/juegos.js'

export const cabecera = (icono, nombre, ...datos) =>
  `${icono} ${negrita(fuenteTitulo(nombre))}${datos.length ? `  ▸  ${datos.map(chica).join('  ·  ')}` : ''}`

export const pista = (valor, maximo = 100, largo = 10) => {
  const llenos = Math.round((Math.min(Math.max(valor, 0), maximo) / maximo) * largo)
  return '▰'.repeat(llenos) + '▱'.repeat(largo - llenos)
}

export const estrellas = (n, de = 3) => '★'.repeat(n) + '☆'.repeat(de - n)

export const seg = (ms) => (ms / 1000).toFixed(1).replace('.', ',')

export const acierto = (jid, respuesta, premio, ms) =>
  [
    `⚡ ${negrita(`${arroba(jid)} ${chica('la clavó')}`)}  ${chica(`en ${seg(ms)} s`)}`,
    `> ${chica('Respuesta')} ▸ ${respuesta}`,
    `> ${chica('Premio')} ▸ ▲ ${dinero(premio)}`
  ].join('\n')

export const sinGanador = (respuesta) =>
  [
    `⌛ ${negrita(chica('Se acabó el tiempo'))}`,
    `> ${chica('Era')} ▸ ${respuesta}`
  ].join('\n')

export const desafio = (icono, nombre, participantes, extra = []) => {
  const [, rival] = participantes[participantes.length - 1]
  return [
    cabecera(icono, nombre),
    ...participantes.map(([etiqueta, jid]) => `> ${etiqueta} ${arroba(jid)}`),
    ...extra.map((linea) => `> ${chica(linea)}`),
    `${arroba(rival)}, ${chica('escribí')} *si* ${chica('para aceptar (30 s).')}`
  ].join('\n')
}

export const venceTiempo = (perdedor, ganador, premio) =>
  `⌛ ${negrita(`${arroba(perdedor)} ${chica('no jugó a tiempo')}`)}\n🏆 ${chica('Gana')} ${arroba(ganador)}  ▲ ${dinero(premio)}`

const idDe = (x) => (typeof x === 'string' ? x : String(x.code ?? x.respuesta ?? x.nombre ?? x.pais ?? x.p ?? x.palabra ?? x.inicio ?? x.id ?? JSON.stringify(x)))

export const elegir = (clave, lista, memoria = 25) => {
  const { vistos, anotar } = recordar(clave, Math.max(1, Math.min(memoria, lista.length - 1)))
  const libres = lista.filter((x) => !vistos.includes(idDe(x)))
  const x = azar(libres.length ? libres : lista)
  anotar(idDe(x))
  return x
}

export const limpiar = (t) => normalizar(t).replace(/[^a-z0-9]+/g, ' ').trim()

export const variantes = (lista) => {
  const set = new Set()
  for (const t of lista.filter(Boolean)) {
    const l = limpiar(t)
    set.add(l)
    set.add(l.replace(/ /g, ''))
    const sin = l.replace(/^(el|la|los|las|un|una) /, '')
    set.add(sin)
    set.add(sin.replace(/ /g, ''))
  }
  set.delete('')
  return set
}

export const distancia = (a, b) => {
  if (a === b) return 0
  let previa = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const actual = [i]
    for (let j = 1; j <= b.length; j++) {
      actual[j] = Math.min(previa[j] + 1, actual[j - 1] + 1, previa[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    previa = actual
  }
  return previa[b.length]
}

export const casi = (texto, validas) => {
  const t = texto.replace(/ /g, '')
  if (t.length < 5) return false
  return validas.some((v) => v.length >= 5 && Math.abs(v.length - t.length) <= 2 && distancia(t, v) <= (v.length >= 10 ? 2 : 1))
}

export const mascara = (texto, nivel = 1) =>
  String(texto)
    .split(' ')
    .map((palabra) => [...palabra].map((c, i) => (!/\p{L}/u.test(c) || i === 0 || (nivel >= 2 && i % 3 === 0) ? c : '_')).join(' '))
    .join('   ')

export const notaTope = (res, juego) => {
  if (!res?.topeado) return ''
  return res.pagado
    ? `> 🧢 ${chica('Tope diario de')} ${juego}${chica(': te pagué solo lo que faltaba')}`
    : `> 🧢 ${chica('Ya cobraste el tope diario de')} ${juego}${chica('. Igual sumás puntos al ranking')}`
}

export const mensajeCierreMes = (cierre) => {
  if (!cierre) return null
  const medallas = ['\ud83e\udd47', '\ud83e\udd48', '\ud83e\udd49']
  const jids = cierre.filas.map((f) => `${f.id}@s.whatsapp.net`)
  const filas = cierre.filas.map((f, i) => `${medallas[i] || `${i + 1}.`} ${arroba(jids[i])}  ${chica(`${f.puntos} pts`)}  \u25b2 ${dinero(f.premio)}`)
  return { texto: `\ud83c\udfc6 ${negrita(fuenteTitulo('Cierre de temporada'))}\n${chica(`Mes de ${cierre.mes}`)}\n\n${filas.join('\n')}`, mentions: jids }
}

export const mensajeCierre = (cierre) => {
  if (!cierre) return null
  const medallas = ['🥇', '🥈', '🥉']
  const jids = cierre.filas.map((f) => `${f.id}@s.whatsapp.net`)
  const filas = cierre.filas.map((f, i) => `${medallas[i] || `${i + 1}.`} ${arroba(jids[i])}  ${chica(`${f.puntos} pts`)}  ▲ ${dinero(f.premio)}`)
  return { texto: `🏆 ${negrita(fuenteTitulo('Cierre semanal de juegos'))}\n${chica(`Semana del ${cierre.semana}`)}\n\n${filas.join('\n')}`, mentions: jids }
}

export const pedirRevancha = async (chat, jugadores, ms = 30000) => {
  const dijeron = new Set()
  await sock.sendText(chat, `🔁 ${arroba(jugadores[0])} y ${arroba(jugadores[1])}, ${chica('escriban')} *revancha* ${chica('para jugar otra (30 s).')}`, { mentions: jugadores })
  const fin = Date.now() + ms
  while (dijeron.size < 2) {
    const r = await sock.waitForMessage((x) => x.chat === chat && /^revancha$/i.test((x.text || '').trim()) && jugadores.some((j) => mismo(sock, x.sender, j)), Math.max(fin - Date.now(), 50))
    if (!r) return false
    dijeron.add(identidad(sock, r.sender))
  }
  return true
}

export const leerApuesta = (m, yo, el) => {
  const bruto = (m.args || []).map(String).find((a) => /^\d{2,7}$/.test(a))
  const n = bruto ? Number(bruto) : 0
  if (!n) return { n: 0 }
  if (n < 10) return { error: 'La apuesta mínima es 10.' }
  if (n > saldo(yo)) return { error: `No te alcanza. Tenés ${dinero(saldo(yo))}.` }
  if (n > saldo(el)) return { error: 'Tu rival no tiene tantas monedas 😅' }
  return { n }
}

export const cerrarPartida = (chat, juego, ganadorJid, perdedorJid, premio, apuesta) => {
  const g = identidad(sock, ganadorJid)
  const p = identidad(sock, perdedorJid)
  if (apuesta) {
    sumar(g, apuesta)
    sumar(p, -apuesta)
    return { ...premiar(chat, g, juego, 0, { puntos: 3, victoria: true }), pagado: apuesta, apuesta: true }
  }
  return premiar(chat, g, juego, premio, { puntos: 3, victoria: true })
}
