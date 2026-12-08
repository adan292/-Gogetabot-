// Zyrix Bot © Axelix09
import path from 'node:path'
import { PLUGINS, resolverPlugin, enviarJs, detalle } from './_plugins.js'

export default {
  nombres: ['verplugin', 'getplugin', 'plugin'],
  reaccion: '👁️',
  ...PLUGINS,
  descripcion: 'te manda el archivo .js de un plugin por nombre de comando o ruta',
  uso: 'verplugin <comando|categoría/nombre>',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim()
    if (!objetivo) return m.reply('Uso: verplugin <comando|categoría/nombre>')
    const ruta = resolverPlugin(objetivo)
    if (!ruta) return m.reply('No encontré ese plugin. Probá con el nombre de un comando (sin prefijo) o categoría/nombre.')
    const info = await detalle(ruta)
    await enviarJs(m, ruta, path.basename(ruta))
    return m.reply(`📄 plugins/${info.relativo} · ${info.kb} KB · ${info.lineas} líneas`)
  }
}
