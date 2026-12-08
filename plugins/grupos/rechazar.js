// Zyrix Bot © Axelix09
import { ADMIN, solicitudes } from './_moderacion.js'

export default {
  nombres: ['rechazar'],
  reaccion: '❌',
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'rechaza solicitudes de ingreso',
  uso: 'rechazar todas|número',
  ejecutar: solicitudes('reject', '🚫 Rechacé')
}
