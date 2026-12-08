// Zyrix Bot © Axelix09
import fs from 'node:fs'
import { PLUGINS, resolverPlugin, descargar } from './_plugins.js'

export default {
  nombres: ['borrarplugin', 'eliminarplugin', 'delplugin'],
  reaccion: '🗑️',
  ...PLUGINS,
  descripcion: 'borra un plugin del disco (pide confirmación)',
  uso: 'borrarplugin <comando|categoría/nombre> confirmar',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim()
    if (!objetivo) return m.reply('Uso: borrarplugin <comando|categoría/nombre> confirmar')
    const ruta = resolverPlugin(objetivo)
    if (!ruta) return m.reply('No encontré ese plugin.')
    if (String(m.args[1] || '').toLowerCase() !== 'confirmar') {
      return m.reply(`⚠️ Vas a borrar ese plugin para siempre. Si estás seguro, mandá:\nborrarplugin ${objetivo} confirmar`)
    }
    await descargar(ruta)
    await fs.promises.rm(ruta)
    return m.reply('🗑️ Plugin borrado y descargado.')
  }
}
