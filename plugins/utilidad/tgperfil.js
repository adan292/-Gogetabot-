// Zyrix Bot © Axelix09
import { crearStalk, linea } from './_stalk.js'
import { PLATAFORMAS } from '../descargas/_ficha.js'

const P = PLATAFORMAS.telegram

export default crearStalk({
  nombres: ['tgperfil', 'telegramperfil'],
  reaccion: '✈️',
  plataforma: P,
  tipo: 'canal o grupo de Telegram',
  endpoint: 'telegram',
  titulo: (d) => d.name || d.username,
  dato: 'usuario',
  ejemplo: 'durov',
  filas: (d) => [
    linea('👤', 'Usuario', d.username ? `@${d.username}` : null),
    linea('📌', 'Tipo', d.type),
    linea('📝', 'Descripción', d.description),
    linea('👥', 'Suscriptores', d.subscribers || d.members),
    linea('✅', 'Verificado', d.verified === true ? 'sí' : d.verified === false ? 'no' : null),
    linea('🔗', 'Enlace', d.username ? `https://t.me/${d.username}` : null)
  ]
})
