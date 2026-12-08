// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.twitter

export default crearStalk({
  nombres: ['twperfil', 'xperfil'],
  reaccion: '🐦',
  plataforma: P,
  tipo: 'perfil de X',
  endpoint: 'twitter',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'elonmusk',
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Bio', d.bio),
    linea('📍', 'Ubicación', d.location),
    linea('👥', 'Seguidores', d.followers),
    linea('➡️', 'Siguiendo', d.following),
    linea('🐦', 'Tweets', d.tweets),
    linea('❤️', 'Likes', d.likes),
    linea('📅', 'Desde', String(d.joined || '').slice(0, 10)),
    linea('🔒', 'Protegida', d.protected === true ? 'sí' : d.protected === false ? 'no' : null),
    linea('🔗', 'Enlace', d.url)
  ]
})
