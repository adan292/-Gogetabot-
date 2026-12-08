// Zyrix Bot © Axelix09
import { guardarTodo } from '../../src/store.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['guardar'],
  reaccion: '💾',
  ...OWNER,
  descripcion: 'fuerza el guardado de datos',
  ejecutar: (m) => {
    guardarTodo()
    return m.reply('💾 Datos guardados.')
  }
}
