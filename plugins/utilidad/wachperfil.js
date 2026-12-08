// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.whatsapp

export default crearStalk({
  nombres: ['wachperfil', 'canalperfil'],
  reaccion: '📺',
  plataforma: P,
  tipo: 'canal de WhatsApp',
  endpoint: 'whatsapp',
  param: 'query',
  titulo: (d) => d.name,
  dato: 'enlace de canal',
  ejemplo: 'https://whatsapp.com/channel/0029Va...',
  filas: (d) => [
    linea('📌', 'Tipo', d.type),
    linea('📝', 'Descripción', d.description),
    linea('👥', 'Seguidores', d.followersText || d.followers),
    linea('🔗', 'Enlace', d.id ? `https://whatsapp.com/channel/${d.id}` : null)
  ]
})
