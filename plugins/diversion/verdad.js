// Zyrix Bot © Axelix09
import { azar } from '../../src/util.js'
import { negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { datos } from './_retos.js'

export default {
  nombres: ['verdad', 'truth'],
  reaccion: '🙊',
  descripcion: 'una pregunta incómoda',
  categoria: 'diversion',
  ejecutar: (m) => m.reply(`🫣 ${negrita(fuenteTitulo('Verdad'))}\n${chica(azar(datos.verdades))}`)
}