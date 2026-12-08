// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.roblox

export default crearStalk({
  nombres: ['rbxperfil', 'robloxperfil'],
  reaccion: '🎮',
  plataforma: P,
  tipo: 'perfil de Roblox',
  endpoint: 'roblox',
  param: 'query',
  titulo: (d) => d.displayName || d.username,
  dato: 'usuario o id',
  ejemplo: 'Roblox',
  imagen: (d) => d.headshot || d.avatar || null,
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Descripción', d.description),
    linea('👥', 'Seguidores', d.followers),
    linea('➡️', 'Siguiendo', d.following),
    linea('🤝', 'Amigos', d.friends),
    linea('📅', 'Desde', String(d.created || '').slice(0, 10)),
    linea('⛔', 'Baneado', d.banned === true ? 'sí' : d.banned === false ? 'no' : null),
    linea('🔗', 'Enlace', d.url)
  ]
})
