// Zyrix Bot © Axelix09
import config from '../../src/config.js'
import { dinero, saldo, carcelResto, motivoCarcel } from '../../src/economia.js'
import { eventoMercado } from '../../src/mercado.js'
import { identidad, cantidad, hoyLocal } from '../../src/util.js'
import { mono, negrita, cursiva, duracion, chica, fuenteTitulo } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'

export const CAT = { categoria: 'economia' }

export const DIA = 86400000

export const HORA = 3600000

export const diaHoy = () => hoyLocal(config.zonaHoraria)

export const ayerDe = (dia) => {
  const [a, mes, d] = dia.split('-').map(Number)
  return new Date(Date.UTC(a, mes - 1, d - 1)).toISOString().slice(0, 10)
}

export const faltanDia = () => {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: config.zonaHoraria,
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
  const partes = Object.fromEntries(fmt.formatToParts(new Date()).filter((p) => p.type !== 'literal').map((p) => [p.type, p.value]))
  return DIA - ((Number(partes.hour) * 3600 + Number(partes.minute) * 60 + Number(partes.second)) * 1000)
}

export const yo = (m) => identidad(sock, m.sender)

export const apuesta = (m, uso, indice = 0) => {
  const id = yo(m)
  const tengo = saldo(id)
  const n = cantidad(m.args[indice], tengo)
  if (!n) return { error: m.reply(`Uso: ${uso}\n_${chica('Podés usar "todo" o "mitad".')}_`) }
  if (n < 10) return { error: m.reply(chica('La apuesta mínima es 10.')) }
  if (n > tengo) return { error: m.reply(`${chica('No te alcanza. Tenés')} ${dinero(tengo)}.`) }
  return { id, n }
}

const ANCHO = 28

export const num = (n) => Number(n).toLocaleString('es-AR')

export const signo = (n) => `${n >= 0 ? '+' : '-'}${num(Math.abs(n))}`

export const pista = (valor, maximo = 100, largo = 10) => {
  const llenos = Math.round((Math.min(Math.max(valor, 0), maximo) / maximo) * largo)
  return '▰'.repeat(llenos) + '▱'.repeat(largo - llenos)
}

const fila = (izquierda, derecha, ancho) => `${izquierda} ${'·'.repeat(Math.max(2, ancho - izquierda.length - String(derecha).length - 2))} ${derecha}`

export const titulo = (icono, nombre, detalle) => `${icono} ${negrita(fuenteTitulo(nombre))}${detalle ? `  ▸  ${chica(detalle)}` : ''}`

export const libro = (encabezado, filas, cierre = []) => {
  const todas = [...filas, ...cierre]
  const ancho = Math.max(ANCHO, ...todas.map(([a, b]) => a.length + String(b).length + 4))
  const lineas = filas.map(([a, b]) => fila(a, b, ancho))
  if (cierre.length) lineas.push('━'.repeat(ancho), ...cierre.map(([a, b]) => fila(a, b, ancho)))
  return `${encabezado}\n${mono(lineas.join('\n'))}`
}

export const ticket = (encabezado, lineas) => [encabezado, ...lineas.map((l) => `> ${chica(l)}`)].join('\n')

export const RAREZA = {
  comun: `◇ ${chica('común')}`,
  raro: `◆ ${chica('raro')}`,
  epico: `✦ ${chica('épico')}`,
  vacio: `◌ ${chica('sin suerte')}`
}

export const hallazgo = ({ icono, oficio, escena, rareza, monto, total }) =>
  [
    titulo(icono, oficio),
    cursiva(chica(escena)),
    `${RAREZA[rareza]}${monto ? `   ▲ ${dinero(monto)}` : ''}`,
    total === undefined ? null : `💼 ${chica('Saldo')} ▸ ${dinero(total)}`
  ].filter(Boolean).join('\n')

export const presidio = (icono, oficio, faltan, motivo) =>
  [
    titulo(icono, oficio, 'en la cárcel'),
    cursiva(chica(motivo ? `Te atraparon: ${motivo}.` : 'Estás tras las rejas.')),
    `${chica('Libre en')} ${negrita(duracion(faltan))}`
  ].join('\n')

export const trasRejas = (m, icono, oficio) => {
  const faltan = carcelResto(yo(m))
  if (!faltan) return null
  return presidio(icono, oficio, faltan, motivoCarcel(yo(m)))
}

export const lineaMercado = () => {
  const ev = eventoMercado()
  if (!ev) return null
  return `📈 ${chica(`${ev.nombre}: apuestas x${ev.multiplicador} por ${duracion(ev.hasta - Date.now())}`)}`
}

export const enfriamiento = (icono, oficio, faltan, total, frase) => {
  const pct = Math.round(((total - faltan) / total) * 100)
  return [
    titulo(icono, oficio, 'en recarga'),
    `${pista(pct)}  ${pct}%`,
    cursiva(chica(frase)),
    `${chica('Disponible en')} ${negrita(duracion(faltan))}`
  ].join('\n')
}