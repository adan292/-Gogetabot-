// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.pinterest

export default crearStalk({
  nombres: ['pinperfil', 'pinstagram'],
  reaccion: '📌',
  plataforma: P,
  tipo: 'perfil de Pinterest',
  endpoint: 'pinterest',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'pinterest',
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Bio', d.bio),
    linea('👥', 'Seguidores', d.followers),
    linea('➡️', 'Siguiendo', d.following),
    linea('📌', 'Pines', d.pins),
    linea('📚', 'Tableros', d.boards),
    linea('👁️', 'Vistas del mes', d.monthlyViews),
    linea('🌐', 'Sitio', d.website),
    linea('🔗', 'Enlace', `https://pinterest.com/${d.username}`)
  ]
})
