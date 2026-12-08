// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { PLUGINS, CARPETA_PLUGINS, resolverPlugin, categoriaValida, cargar, descargar } from './_plugins.js'

export default {
  nombres: ['moverplugin', 'moveplugin'],
  reaccion: '📦',
  ...PLUGINS,
  descripcion: 'mueve un plugin a otra categoría',
  uso: 'moverplugin <comando|categoría/nombre> <categoría destino>',
  ejecutar: async (m) => {
    const actual = String(m.args[0] || '').trim()
    const destinoCategoria = categoriaValida(m.args[1])
    if (!actual || !destinoCategoria) return m.reply('Uso: moverplugin <comando|categoría/nombre> <categoría destino>')
    const origen = resolverPlugin(actual)
    if (!origen) return m.reply('No encontré ese plugin.')
    const categoriaVieja = path.basename(path.dirname(origen))
    const archivo = path.basename(origen)
    if (categoriaVieja === destinoCategoria) return m.reply('Ya está en esa categoría.')
    const destino = path.join(CARPETA_PLUGINS, destinoCategoria, archivo)
    if (fs.existsSync(destino)) return m.reply(`Ya existe plugins/${destinoCategoria}/${archivo}.`)
    await fs.promises.mkdir(path.join(CARPETA_PLUGINS, destinoCategoria), { recursive: true })
    await descargar(origen)
    await fs.promises.rename(origen, destino)
    const ok = await cargar(destino)
    return m.reply(ok
      ? `✅ Movido a plugins/${destinoCategoria}/${archivo}`
      : `⚠️ Movido a plugins/${destinoCategoria}/${archivo} pero falló al cargar; usá recargarplugin.`)
  }
}
