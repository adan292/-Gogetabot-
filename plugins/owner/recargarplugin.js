// Zyrix Bot © Axelix09
import { PLUGINS, resolverPlugin, listaRutas, cargar } from './_plugins.js'

export default {
  nombres: ['recargarplugin', 'reloadplugin', 'recargar'],
  reaccion: '🔄',
  ...PLUGINS,
  descripcion: 'recarga un plugin, una categoría o todos desde el disco',
  uso: 'recargarplugin <comando|categoría|todo>',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim().toLowerCase()
    if (!objetivo) return m.reply('Uso: recargarplugin <comando|categoría|todo>')
    const todo = ['todo', 'all', 'todos'].includes(objetivo)
    if (!todo && !resolverPlugin(objetivo)) {
      const rutas = await listaRutas(objetivo)
      if (!rutas) return m.reply('No encontré ese comando, plugin o categoría.')
    }
    const rutas = todo ? await listaRutas('todo') : await listaRutas(objetivo)
    if (!rutas?.length) {
      const ruta = resolverPlugin(objetivo)
      if (!ruta) return m.reply('No encontré ese comando, plugin o categoría.')
      const ok = await cargar(ruta)
      return ok ? m.reply('🔄 Plugin recargado.') : m.reply('⚠️ El plugin recargó con error; revisá consola o usá errores.')
    }
    let ok = 0
    let fallos = 0
    for (const ruta of rutas) (await cargar(ruta) ? ok++ : fallos++)
    return m.reply(`🔄 Recargados ${ok} plugin${ok === 1 ? '' : 's'}${fallos ? ` · ⚠️ ${fallos} con error` : ''}.`)
  }
}
