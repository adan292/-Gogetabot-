// Zyrix Bot © Axelix09
import { PLATAFORMAS } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { entregarAudio } from './_youtube.js'

const P = PLATAFORMAS.youtube

export default {
  nombres: ['ytmp3', 'yta'],
  reaccion: '🎧',
  categoria: 'descargas',
  descripcion: 'bajá el audio de un video de YouTube (enlace o búsqueda)',
  uso: 'ytmp3 <enlace|búsqueda>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}ytmp3 https://youtu.be/…'),
    scraper: 'youtube',
    obtener: ({ ytDownload }, consulta) => ytDownload(consulta, 'audio'),
    enviar: entregarAudio
  })
}
