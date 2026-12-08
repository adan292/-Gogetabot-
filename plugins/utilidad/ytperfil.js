// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.youtube

export default crearStalk({
  nombres: ['ytperfil'],
  reaccion: '▶️',
  plataforma: P,
  tipo: 'canal de YouTube',
  endpoint: 'youtube',
  param: 'channel',
  titulo: (d) => d.name || d.handle,
  dato: 'canal o handle',
  ejemplo: '@midudev',
  filas: (d) => [
    linea('🙋', 'Handle', d.handle),
    linea('👥', 'Suscriptores', d.subscribersText || d.subscribers),
    linea('👁️', 'Visitas', d.views),
    linea('🎬', 'Videos', d.videos),
    linea('📅', 'Desde', d.joined),
    linea('🌍', 'País', d.country),
    linea('🔗', 'Enlace', d.url)
  ]
})
