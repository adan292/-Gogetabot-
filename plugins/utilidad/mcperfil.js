// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.minecraft

export default crearStalk({
  nombres: ['mcperfil'],
  reaccion: '⛏️',
  plataforma: P,
  tipo: 'cuenta de Minecraft',
  endpoint: 'minecraft',
  param: 'query',
  titulo: (d) => d.username,
  dato: 'nick',
  ejemplo: 'Notch',
  imagen: (d) => d.avatar || d.skin || null,
  filas: (d) => [
    linea('🆔', 'UUID', d.uuid),
    linea('🧍', 'Modelo', d.model === 'slim' ? 'slim (Alex)' : 'classic (Steve)'),
    linea('🧣', 'Capa', d.cape ? 'sí' : 'no'),
    linea('🔗', 'Perfil', `https://namemc.com/profile/${d.username}`)
  ]
})
