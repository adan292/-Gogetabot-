// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.npm

export default crearStalk({
  nombres: ['npmperfil'],
  reaccion: '📦',
  plataforma: P,
  tipo: 'paquete de npm',
  endpoint: 'npm',
  param: 'query',
  titulo: (d) => d.name,
  dato: 'paquete',
  ejemplo: 'express',
  imagen: () => null,
  filas: (d) => [
    linea('🏷️', 'Versión', d.version),
    linea('📝', 'Descripción', d.description),
    linea('👤', 'Autor', d.author),
    linea('⚖️', 'Licencia', d.license),
    linea('📥', 'Descargas del mes', d.downloads?.lastMonth),
    linea('🗃️', 'Versiones', d.versions),
    linea('🌐', 'Sitio', d.homepage),
    linea('🔗', 'Enlace', d.url)
  ]
})
