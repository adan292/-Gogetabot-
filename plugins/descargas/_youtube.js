// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { PLATAFORMAS, ficha, segundos } from './_ficha.js'
import { enviarAudio, enviarImagen, enviarVideo } from './_medios.js'

export const P = PLATAFORMAS.youtube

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
    detalles: [r.author && `👤 ${r.author}`, `⏱ ${r.duration}${tipo === 'audio' || !r.quality ? '' : ` · ${r.quality}`}`]
  })

export const entregarAudio = async (m, r) => {
  verificarDuracion(r, 'audio')
  const texto = tarjeta(r, 'audio')
  if (r.thumbnail) await enviarImagen(m, r.thumbnail, texto).catch(() => m.reply(texto))
  else await m.reply(texto)
  return enviarAudio(m, r.url, { fileName: r.filename })
}

export const entregarVideo = (m, r) => {
  verificarDuracion(r, 'video')
  return enviarVideo(m, r.url, tarjeta(r, 'video'))
}
