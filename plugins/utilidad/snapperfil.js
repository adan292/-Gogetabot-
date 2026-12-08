// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.snapchat

export default crearStalk({
  nombres: ['snapperfil'],
  reaccion: '👻',
  plataforma: P,
  tipo: 'perfil de Snapchat',
  endpoint: 'snapchat',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'djkhaled300',
  filas: (d) => [
    linea('👤', 'Usuario', `@${d.username}`),
    linea('📝', 'Bio', d.bio),
    linea('👥', 'Suscriptores', d.subscribers),
    linea('✅', 'Verificado', d.verified === true ? 'sí' : d.verified === false ? 'no' : null),
    linea('🌐', 'Sitio', d.website),
    linea('🔗', 'Enlace', d.url)
  ]
})
