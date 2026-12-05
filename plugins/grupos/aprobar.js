// Zyrix Bot © Axelix09
import { ADMIN, solicitudes } from './_moderacion.js'

export default {
  nombres: ['aprobar'],
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'aprueba solicitudes de ingreso',
  uso: 'aprobar todas|número',
  ejecutar: solicitudes('approve', '✅ Aprobé')
}
