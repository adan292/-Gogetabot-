// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'
import { cfg } from '../../src/contexto.js'

export default {
  nombres: ['creador', 'owner'],
  descripcion: 'contacto del dueño',
  categoria: 'utilidad',
  ejecutar: (m) =>
    m.reply(tarjeta('Creador', cfg.duenos.map((n) => `👑 wa.me/${n}`)))
}
