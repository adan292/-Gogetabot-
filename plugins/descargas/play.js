// Zyrix Bot © Axelix09
import { PLATAFORMAS } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { entregarAudio } from './_youtube.js'

const P = PLATAFORMAS.youtube

export default {
  nombres: ['play', 'musica', 'song', 'music'],
  reaccion: '🎧',
  categoria: 'descargas',
  descripcion: 'buscá una canción en YouTube y recibila en audio',
  uso: 'play <canción>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}play nombre de la canción'),
    scraper: 'youtube',
    obtener: ({ ytDownload }, consulta) => ytDownload(consulta, 'audio'),
    enviar: entregarAudio
  })
}
