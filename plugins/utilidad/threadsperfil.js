// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.threads

export default crearStalk({
  nombres: ['threadsperfil'],
  reaccion: '🧵',
  plataforma: P,
  tipo: 'perfil de Threads',
  endpoint: 'threads',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'zuck',
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Bio', d.bio),
    linea('👥', 'Seguidores', d.followers),
    linea('🧵', 'Publicaciones', d.threads),
    linea('✅', 'Verificado', d.verified === true ? 'sí' : d.verified === false ? 'no' : null),
    linea('🔗', 'Enlace', `https://www.threads.net/@${d.username}`)
  ]
})
