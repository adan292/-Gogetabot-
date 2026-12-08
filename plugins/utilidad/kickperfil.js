// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.kick

export default crearStalk({
  nombres: ['kickperfil'],
  reaccion: '👢',
  plataforma: P,
  tipo: 'canal de Kick',
  endpoint: 'kick',
  titulo: (d) => d.username,
  dato: 'usuario',
  ejemplo: 'xqc',
  filas: (d) => [
    linea('📝', 'Bio', d.bio),
    linea('👥', 'Seguidores', d.followers),
    linea('✅', 'Verificado', d.verified === true ? 'sí' : d.verified === false ? 'no' : null),
    d.live ? '🔴 ▸ está EN VIVO ahora' : linea('🔴', 'En vivo', 'no'),
    linea('🎯', 'Últimas categorías', (d.recentCategories || []).slice(0, 3).join(', ')),
    linea('🔗', 'Enlace', d.url)
  ]
})
