// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { error } from '../../src/consola.js'
import { PLATAFORMAS, ficha, segundos } from './_ficha.js'
import { enviarAudio, enviarVideo, enviarImagenDatos } from './_medios.js'

export const P = PLATAFORMAS.youtube

const MINIATURAS = new Map()

const descargarMiniatura = async (url) => {
  const control = new AbortController()
  const reloj = setTimeout(() => control.abort(), 8000)
  try {
    const respuesta = await fetch(url, { signal: control.signal, redirect: 'follow' })
    if (!respuesta.ok) return null
    if (!(respuesta.headers.get('content-type') || '').startsWith('image/')) return null
    const datos = Buffer.from(await respuesta.arrayBuffer())
    return datos.length > 1000 ? datos : null
  } catch {
    return null
  } finally {
    clearTimeout(reloj)
  }
}

export const miniatura = async (r) => {
  const id = /(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/.exec(r.source || r.url || '')?.[1]
    || (/^[\w-]{11}$/.test(r.id || '') ? r.id : null)
    || /([\w-]{11})\./.exec(r.thumbnail || '')?.[1]
  if (id && MINIATURAS.has(id)) return MINIATURAS.get(id)
  const candidatas = [r.thumbnail, id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, id && `https://i.ytimg.com/vi/${id}/mqdefault.jpg`].filter(Boolean)
  for (const url of candidatas) {
    const datos = await descargarMiniatura(url)
    if (datos) {
      if (id && MINIATURAS.size > 120) MINIATURAS.clear()
      if (id) MINIATURAS.set(id, datos)
      return datos
    }
  }
  return null
}

const limiteMinutos = (tipo) => (tipo === 'audio' ? cfg.descargas?.maxMinutosAudio ?? 30 : cfg.descargas?.maxMinutosVideo ?? 15)

export const verificarDuracion = (r, tipo) => {
  const maximo = limiteMinutos(tipo)
  if (segundos(r.duration) > maximo * 60) throw new Error(`Dura ${r.duration} y el máximo es de ${maximo} minutos.`)
}

export const tarjeta = (r, tipo) =>
  ficha({
    plataforma: P,
    tipo: tipo === 'audio' ? 'audio' : `video ${r.quality || ''}`.trim(),
    titulo: r.title,
    detalles: [r.author && `👤 ${r.author}`, `⏱ ${r.duration}${r.quality ? ` · ${r.quality}` : ''}`]
  })

// La vista previa es la miniatura como imagen real con la ficha en el caption: se ve siempre y
// no depende de tarjetas de enlace, que WhatsApp no renderiza en cuentas normales.
const publicar = async (m, texto, foto) => {
  if (!foto) {
    error('[youtube] no pude bajar la miniatura; mando la ficha como texto')
    await m.reply(texto)
    return false
  }
  try {
    const envio = await enviarImagenDatos(m, foto, texto)
    if (envio?.status !== 'unconfirmed') return true
    error('[youtube] WhatsApp no confirmó la vista previa; la mando como texto')
  } catch (e) {
    error(`[youtube] la vista previa falló (${e?.message || e}); la mando como texto`)
  }
  await m.reply(texto)
  return false
}

export const entregarAudio = async (m, r) => {
  verificarDuracion(r, 'audio')
  const texto = tarjeta(r, 'audio')
  const foto = await miniatura(r)
  await publicar(m, texto, foto)
  return enviarAudio(m, r.url, { fileName: r.filename })
}

export const entregarVideo = async (m, r) => {
  verificarDuracion(r, 'video')
  const texto = tarjeta(r, 'video')
  const foto = await miniatura(r)
  const publicada = await publicar(m, texto, foto)
  return enviarVideo(m, r.url, publicada ? undefined : texto)
}
