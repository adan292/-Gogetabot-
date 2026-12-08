// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { normalizar } from '../../src/util.js'
import { SOLO_GRUPO } from './_gestion.js'

export default {
  nombres: ['nota'],
  reaccion: '📝',
  ...SOLO_GRUPO,
  descripcion: 'muestra una nota guardada del grupo',
  uso: 'nota nombre',
  ejecutar: (m) => {
    const nombre = normalizar(m.args[0] || '')
    if (!nombre) return m.reply('Uso: nota reglas\n_Mirá las que hay con: notas_')
    const nota = (grupo(m.chat).notas || {})[nombre]
    return m.reply(nota || 'No hay una nota con ese nombre 🤔 Mirá la lista con notas.')
  }
}
