// Zyrix Bot © Axelix09
import { PLATAFORMAS } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { entregarVideo } from './_youtube.js'

const P = PLATAFORMAS.youtube

export default {
  nombres: ['ytmp4', 'ytv'],
  reaccion: '🎬',
  categoria: 'descargas',
  descripcion: 'bajá un video de YouTube (enlace o búsqueda)',
  uso: 'ytmp4 <enlace|búsqueda>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}ytmp4 https://youtu.be/…'),
    scraper: 'youtube',
    obtener: ({ ytDownload }, consulta) => ytDownload(consulta, 'video'),
    enviar: entregarVideo
  })
}
