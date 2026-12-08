// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'
import { datos } from './_extras.js'

export default {
  nombres: ['dato'],
  reaccion: '🧠',
  descripcion: 'un dato curioso',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`🧠 ${azar(datos.datos)}`)
}
