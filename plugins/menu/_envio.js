// Zyrix Bot © Axelix09
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { sock, cfg } from '../../src/contexto.js'
import { partir } from './_texto.js'
import { conLetras } from '../../src/ui.js'

const ruta = (nombre) => fileURLToPath(new URL(`../../assets/${nombre}`, import.meta.url))

export const IMAGENES = {
  principal: ruta('categorias/principal.jpg'),
  directorio: ruta('categorias/principal.jpg')
}

export const imagenCategoria = (clave) => (/^[a-z0-9_-]+$/.test(clave || '') ? ruta(`categorias/${clave}.jpg`) : undefined)

const memoria = new Map()

export const enviarImagenConTexto = async (m, imagen, texto) => {
  const foto = await cargarImagen(imagen)
  if (!foto) return enviarTexto(m, texto)
  return sock.sendImage(m.chat, foto, { caption: texto, quoted: citar(m) })
}

export const enviarConPreview = async (m, imagen, texto, { titulo = '', cuerpo = '', url = cfg.canal } = {}) => {
  const foto = await cargarImagen(imagen)
  if (!foto) return enviarTexto(m, texto)
  return sock.sendText(m.chat, texto, {
    quoted: citar(m),
    adReply: {
      title: titulo,
      body: cuerpo,
      thumbnail: foto,
      mediaType: 1,
      renderLargerThumbnail: true,
      showAdAttribution: false,
      ...(url ? { sourceUrl: url } : {})
    }
  })
}

const cargarImagen = async (archivo) => {
  if (!archivo || !existsSync(archivo)) return undefined
  if (!memoria.has(archivo)) memoria.set(archivo, await readFile(archivo))
  return memoria.get(archivo)
}

export const desenvolver = (mensaje) => {
  let actual = mensaje
  for (let i = 0; i < 5 && actual; i++) {
    const dentro = actual.ephemeralMessage?.message || actual.viewOnceMessage?.message || actual.viewOnceMessageV2?.message || actual.documentWithCaptionMessage?.message
    if (!dentro) break
    actual = dentro
  }
  return actual
}

export const esRespuesta = (m) => {
  const msg = desenvolver(m.message)
  return Boolean(msg?.interactiveResponseMessage || msg?.listResponseMessage || msg?.buttonsResponseMessage || msg?.templateButtonReplyMessage)
}

export const citar = (m) => (esRespuesta(m) ? undefined : m.event)

export const enviarTexto = async (m, texto) => {
  const partes = partir(texto)
  for (const [i, parte] of partes.entries()) await sock.sendText(m.chat, conLetras(parte), { quoted: i === 0 ? citar(m) : undefined })
}

export const enviarInteractivo = async (m, { imagen, texto, botones }) => {
  const opciones = {
    text: conLetras(texto),
    footer: `${cfg.nombre} · ${cfg.prefijos[0]}menu`,
    buttons: botones,
    quoted: citar(m)
  }
  const foto = await cargarImagen(imagen)
  if (foto) {
    try {
      return await sock.sendInteractive(m.chat, { ...opciones, image: foto })
    } catch (error) {
      if (!/upload|fetch|media|network|econn|enotfound|timeout/i.test(String(error?.message || error))) throw error
    }
  }
  return sock.sendInteractive(m.chat, opciones)
}

export const conRespaldo = async (etiqueta, intento, respaldo) => {
  try {
    return await intento()
  } catch (error) {
    console.error(`[menu] No se pudo enviar ${etiqueta}; envío texto:`, error?.message || error)
    return respaldo()
  }
}
