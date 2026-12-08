// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarVideo } from './_medios.js'

const P = PLATAFORMAS.pinterest

export default {
  nombres: ['pinvideo', 'pinvid'],
  reaccion: '📌',
  categoria: 'descargas',
  descripcion: 'bajá un video de Pinterest, por enlace o búsqueda',
  uso: 'pinvideo <enlace|búsqueda>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}pinvideo anime  ·  {p}pinvideo https://pin.it/…'),
    scraper: 'pinterest',
    obtener: ({ pinvid }, consulta) => pinvid(consulta, 5),
    enviar: (m, r, { entrada }) => {
      const video = Array.isArray(r) && r.find((item) => item?.video)?.video
      if (!video) throw new Error('No encontré un video en ese pin o búsqueda.')
      return enviarVideo(m, video, ficha({ plataforma: P, tipo: 'video', titulo: entrada }), { Referer: 'https://www.pinterest.com/' })
    }
  })
}
