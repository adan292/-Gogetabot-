// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'
import { datos } from './_extras.js'

export default {
  nombres: ['piropo'],
  reaccion: '💖',
  descripcion: 'un piropo para tirar',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`😏 ${azar(datos.piropos)}`)
}
