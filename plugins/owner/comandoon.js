// Zyrix Bot © Axelix09
import { ajustes, marcar } from '../../src/global.js'
import { negrita } from '../../src/ui.js'
import { OWNER, entradaDe } from './_sistema.js'

export default {
  nombres: ['comandoon'],
  reaccion: '🔛',
  ...OWNER,
  descripcion: 'vuelve a prender un comando',
  uso: 'comandoon trivia',
  ejecutar: (m) => {
    const entrada = entradaDe(m.args[0])
    if (!entrada) return m.reply('Uso: comandoon trivia')
    if (!ajustes.off.includes(entrada.id)) return m.reply('Ese comando ya está prendido.')
    ajustes.off = ajustes.off.filter((id) => id !== entrada.id)
    marcar()
    return m.reply(`✅ Volvió ${negrita(entrada.id)}.`)
  }
}
