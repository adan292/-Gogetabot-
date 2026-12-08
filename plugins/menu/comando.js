// Zyrix Bot © Axelix09
import { normalizar } from '../../src/util.js'
import { detalleComando } from './_pantallas.js'

export default {
  nombres: ['comando', 'cmd'],
  reaccion: '📖',
  descripcion: 'detalle de un comando',
  uso: 'comando kick',
  categoria: 'utilidad',
  ejecutar: (m) => detalleComando(m, normalizar(m.args[0]))
}
