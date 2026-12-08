// Zyrix Bot © Axelix09
import { negrita } from '../../src/ui.js'
import { cfg } from '../../src/contexto.js'

export default {
  nombres: ['hora'],
  reaccion: '🕒',
  descripcion: 'fecha y hora',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const ahora = new Date()
    let texto
    try {
      texto = ahora.toLocaleString('es-AR', { timeZone: cfg.zonaHoraria, dateStyle: 'full', timeStyle: 'short' })
    } catch {
      texto = ahora.toLocaleString('es-AR')
    }
    return m.reply(`🕒 ${negrita(texto)}\n_${cfg.zonaHoraria}_`)
  }
}
