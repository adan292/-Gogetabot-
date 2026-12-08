// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { PLUGINS, resolverPlugin, destinoDe, rutaDeRelativo, cargar, descargar } from './_plugins.js'

export default {
  nombres: ['renombrarplugin', 'renameplugin'],
  reaccion: '📄',
  ...PLUGINS,
  descripcion: 'renombra un plugin (y opcionalmente lo mueve de categoría)',
  uso: 'renombrarplugin <comando|categoría/nombre> <nuevo|categoría/nuevo>',
  ejecutar: async (m) => {
    const actual = String(m.args[0] || '').trim()
    const nuevo = destinoDe(m.args[1] || '')
    if (!actual || !nuevo) return m.reply('Uso: renombrarplugin <comando|categoría/nombre> <nuevo|categoría/nuevo>')
    const origen = resolverPlugin(actual)
    if (!origen) return m.reply('No encontré ese plugin.')
    const categoriaVieja = path.basename(path.dirname(origen))
    const categoria = nuevo.categoria || categoriaVieja
    const destino = rutaDeRelativo(`${categoria}/${nuevo.archivo}.js`)
    if (!destino || destino === origen) return m.reply('Ese nombre nuevo no es válido o es igual al actual.')
    if (fs.existsSync(destino)) return m.reply(`Ya existe plugins/${categoria}/${nuevo.archivo}.js.`)
    await fs.promises.mkdir(path.dirname(destino), { recursive: true })
    await descargar(origen)
    await fs.promises.rename(origen, destino)
    const ok = await cargar(destino)
    return m.reply(ok
      ? `✅ Renombrado a plugins/${categoria}/${nuevo.archivo}.js`
      : `⚠️ Movido a plugins/${categoria}/${nuevo.archivo}.js pero falló al cargar; usá recargarplugin.`)
  }
}
