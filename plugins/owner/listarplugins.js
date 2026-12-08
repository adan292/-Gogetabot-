// Zyrix Bot © Axelix09
import { PLUGINS, categorias, archivosDe, esPluginCargable } from './_plugins.js'

export default {
  nombres: ['listarplugins', 'pluginslista'],
  reaccion: '📋',
  ...PLUGINS,
  descripcion: 'lista las categorías de plugins o los archivos de una categoría',
  uso: 'listarplugins [categoría]',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim().toLowerCase()
    const carpetas = await categorias()
    if (!objetivo) {
      const lineas = []
      let total = 0
      for (const categoria of carpetas) {
        const n = (await archivosDe(categoria)).filter(esPluginCargable).length
        total += n
        lineas.push(`📁 ${categoria}: ${n}`)
      }
      return m.reply(`🗂️ ${total} plugins en ${carpetas.length} categorías\n\n${lineas.join('\n')}\n\nUsá listarplugins <categoría> para ver los archivos.`)
    }
    if (!carpetas.includes(objetivo)) return m.reply('No encontré esa categoría.')
    const archivos = (await archivosDe(objetivo)).filter(esPluginCargable).map((f) => f.replace(/\.js$/, ''))
    if (!archivos.length) return m.reply('Esa categoría no tiene plugins.')
    return m.reply(`📁 ${objetivo} (${archivos.length}):\n\n${archivos.join(', ')}`)
  }
}
