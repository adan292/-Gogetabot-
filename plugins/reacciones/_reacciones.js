// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { rutaDatabase } from '../../src/rutas.js'
import { sock } from '../../src/contexto.js'
import { crearStore } from '../../src/store.js'
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { azar, identidad, mismo, objetivo } from '../../src/util.js'
import { ACCIONES } from './_acciones.js'
import { obtenerVideo } from './_gif.js'

export const GIFS = JSON.parse(readFileSync(new URL('../../data/anime-react.json', import.meta.url), 'utf8'))

const almacen = crearStore(rutaDatabase('reacciones.json'))

export const estadisticas = almacen.datos

const RECIENTES = 8

const HITO_PAR = 10

const HITO_PROPIO = 25

const recientes = new Map()

const cantidad = (accion, n) => `${n} ${accion.cosa[n === 1 ? 0 : 1]}`

export const elegirGif = (clave) => {
  const lista = GIFS[clave]
  const vistos = recientes.get(clave) || []
  const candidatos = lista.filter((url) => !vistos.includes(url))
  const url = azar(candidatos.length ? candidatos : lista)
  recientes.set(clave, [...vistos, url].slice(-Math.min(RECIENTES, Math.floor(lista.length / 2))))
  return url
}

export const registrar = (clave, a, b) => {
  const e = (estadisticas[clave] ||= { dados: {}, recibidos: {}, pares: {} })
  e.dados[a] = (e.dados[a] || 0) + 1
  let par = 0
  if (b) {
    e.recibidos[b] = (e.recibidos[b] || 0) + 1
    const llave = `${a}>${b}`
    par = e.pares[llave] = (e.pares[llave] || 0) + 1
  }
  almacen.marcar()
  return { propios: e.dados[a], recibidos: b ? e.recibidos[b] : 0, par }
}

const plantilla = (frase, a, b) => frase.replaceAll('{a}', a).replaceAll('{b}', b)

export const escena = (clave, a, b, marca, propia = false) => {
  const accion = ACCIONES[clave]
  const entrante = Boolean(b) && !propia
  const frases = entrante ? accion.con : propia && accion.yo ? accion.yo : accion.solo || accion.yo
  const detalle = entrante
    ? [
        marca.par % HITO_PAR === 0 ? `🎉 ${chica(`¡Hito! ${cantidad(accion, marca.par)} entre ustedes`)}` : `🔁 ${chica(`Entre ustedes: ${cantidad(accion, marca.par)}`)}`,
        `🎁 ${b} ${chica(`recibió ${cantidad(accion, marca.recibidos)} en total`)}`
      ]
    : [marca.propios % HITO_PROPIO === 0 ? `🎉 ${chica(`¡Hito! ${cantidad(accion, marca.propios)}`)}` : propia ? `🔁 ${chica(`En total diste ${cantidad(accion, marca.propios)}`)}` : `🔁 ${chica(`Ya van ${cantidad(accion, marca.propios)}`)}`]
  return [`${accion.emoji} ${negrita(fuenteTitulo(accion.titulo))}`, chica(plantilla(azar(frases), a, b || '')), ...detalle.map((linea) => `> ${linea}`)].join('\n')
}

const enviar = async (m, clave, caption, mentions) => {
  for (let intento = 0; intento < 2; intento++) {
    try {
      const video = await obtenerVideo(elegirGif(clave))
      return await sock.sendVideo(m.chat, video, { gif: true, mimetype: 'video/mp4', caption, mentions, quoted: m.event })
    } catch (error) {
      if (/FFmpeg/.test(String(error?.message))) break
    }
  }
  return sock.sendText(m.chat, caption, { mentions, quoted: m.event })
}

export const reaccionar = async (m, clave) => {
  const accion = ACCIONES[clave]
  const destino = accion.modo === 'solo' ? null : objetivo(m)
  if (accion.modo === 'con' && !destino) return m.reply(`${chica('Mencioná a alguien o respondé a su mensaje:')} ${m.prefix}${accion.nombres[0]} @user`)
  const propia = Boolean(destino) && mismo(sock, destino, m.sender)
  const entrante = Boolean(destino) && !propia
  const marca = registrar(clave, identidad(sock, m.sender), entrante ? identidad(sock, destino) : null)
  const caption = escena(clave, arroba(m.sender), entrante ? arroba(destino) : null, marca, propia)
  return enviar(m, clave, caption, entrante ? [m.sender, destino] : [m.sender])
}

export const reaccion = (clave) => {
  const accion = ACCIONES[clave]
  const principal = accion.nombres[0]
  return {
    nombres: accion.nombres,
    reaccion: accion.emoji,
    categoria: 'reacciones',
    descripcion: accion.descripcion,
    ...(accion.modo === 'con' ? { uso: `${principal} @user`, soloGrupo: true } : {}),
    ...(accion.modo === 'opcional' ? { uso: `${principal} [@user]` } : {}),
    espera: 5,
    ejecutar: (m) => reaccionar(m, clave)
  }
}