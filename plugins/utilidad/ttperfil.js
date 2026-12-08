// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.tiktok

export default crearStalk({
  nombres: ['ttperfil', 'tiktokperfil'],
  reaccion: '🎬',
  plataforma: P,
  tipo: 'perfil de TikTok',
  endpoint: 'tiktok',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'tiktok',
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Bio', d.bio),
    linea('👥', 'Seguidores', d.followers),
    linea('➡️', 'Siguiendo', d.following),
    linea('❤️', 'Likes', d.likes),
    linea('🎬', 'Videos', d.videos),
    linea('✅', 'Verificado', d.verified === true ? 'sí' : d.verified === false ? 'no' : null),
    linea('🔒', 'Privada', d.private === true ? 'sí' : d.private === false ? 'no' : null),
    linea('🔗', 'Enlace', `https://tiktok.com/@${d.username}`)
  ]
})
