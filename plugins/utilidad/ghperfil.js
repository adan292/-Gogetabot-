// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.github

export default crearStalk({
  nombres: ['ghperfil', 'githubperfil'],
  reaccion: '🐙',
  plataforma: P,
  tipo: 'repositorio de GitHub',
  endpoint: 'github',
  param: 'query',
  titulo: (d) => d.fullName,
  dato: 'usuario/repo',
  ejemplo: 'torvalds/linux',
  imagen: () => null,
  filas: (d) => [
    linea('📝', 'Descripción', d.description),
    linea('💻', 'Lenguaje', d.language),
    linea('⚖️', 'Licencia', d.license),
    linea('⭐', 'Estrellas', d.stars),
    linea('🍴', 'Forks', d.forks),
    linea('🐛', 'Issues abiertos', d.issues),
    linea('🔗', 'Enlace', d.url)
  ]
})
