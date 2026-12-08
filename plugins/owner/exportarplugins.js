// Zyrix Bot © Axelix09
import { PLUGINS, listaRutas, enviarJs, empaquetar } from './_plugins.js'

export default {
  nombres: ['exportarplugins', 'exportplugins'],
  reaccion: '📤',
  ...PLUGINS,
  descripcion: 'te manda los plugins de una categoría o todos en un solo archivo',
  uso: 'exportarplugins <categoría|todo>',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim().toLowerCase()
    if (!objetivo) return m.reply('Uso: exportarplugins <categoría|todo>')
    const rutas = await listaRutas(objetivo)
    if (!rutas) return m.reply('No encontré esa categoría. Usá listarplugins para verlas.')
    if (!rutas.length) return m.reply('Esa categoría no tiene plugins.')
    const paquete = await empaquetar(rutas)
    const nombre = objetivo === 'todo' ? 'zyrix-plugins-todos.js' : `zyrix-plugins-${objetivo}.js`
    await enviarJs(m, paquete, nombre)
    return m.reply(`📦 ${rutas.length} plugin${rutas.length === 1 ? '' : 's'} de ${objetivo} en ${nombre}. Cada bloque empieza con la ruta original como comentario.`)
  }
}
