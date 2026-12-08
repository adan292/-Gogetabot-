// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.twitch

export default crearStalk({
  nombres: ['twitchperfil'],
  reaccion: '🎮',
  plataforma: P,
  tipo: 'canal de Twitch',
  endpoint: 'twitch',
  titulo: (d) => d.name || d.login,
  dato: 'canal',
  ejemplo: 'ninja',
  filas: (d) => [
    linea('👤', 'Usuario', d.login ? `@${d.login}` : null),
    linea('📝', 'Descripción', d.description),
    linea('👥', 'Seguidores', d.followers),
    linea('✅', 'Partner', d.partner === true ? 'sí' : d.partner === false ? 'no' : null),
    d.live ? '🔴 ▸ está EN VIVO ahora' : linea('🔴', 'En vivo', 'no'),
    linea('📺', 'Último stream', d.lastBroadcast?.title),
    linea('📅', 'Desde', String(d.created || '').slice(0, 10)),
    linea('🔗', 'Enlace', d.url)
  ]
})
