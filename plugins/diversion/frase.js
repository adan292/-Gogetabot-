// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'
import { datos } from './_social.js'

export default {
  nombres: ['frase'],
  reaccion: '💬',
  descripcion: 'una frase motivadora',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`💭 _${azar(datos.frases)}_`)
}
