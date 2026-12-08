// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { negrita } from '../../src/ui.js'
import { CAT } from './_codigos.js'

export default {
  nombres: ['prefijo', 'prefijos'],
  reaccion: '⌨️',
  ...CAT,
  descripcion: 'muestra los prefijos del bot',
  ejecutar: (m) => m.reply(`🔣 Prefijos: ${negrita(cfg.prefijos.join('  '))}\nEjemplo: ${m.prefix || cfg.prefijos[0]}menu`)
}
