// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'
import { datos } from './_social.js'

export default {
  nombres: ['chiste'],
  reaccion: '😂',
  descripcion: 'un chiste',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`😂 ${azar(datos.chistes)}`)
}
