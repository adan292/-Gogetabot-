// Zyrix Bot © Axelix09
import { ajustes, marcar } from '../../src/global.js'
import { normalizar } from '../../src/util.js'
import { negrita } from '../../src/ui.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['modo'],
  reaccion: '🔧',
  ...OWNER,
  descripcion: 'modo público o privado del bot',
  uso: 'modo publico|privado',
  ejecutar: (m) => {
    const v = normalizar(m.args[0] || '')
    if (!['publico', 'privado'].includes(v)) return m.reply(`Modo actual: ${negrita(ajustes.modo)}\nUso: modo publico | privado\n_En privado solo respondo al dueño._`)
    ajustes.modo = v
    marcar()
    return m.reply(v === 'privado' ? '🔒 Modo privado: solo respondo al dueño.' : '🔓 Modo público: respondo a todos.')
  }
}
