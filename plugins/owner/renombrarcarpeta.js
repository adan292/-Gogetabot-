// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { PLUGINS, categoriaValida, archivosDe, esPluginCargable, rutaDeRelativo, cargar, descargar } from './_plugins.js'

export default {
  nombres: ['renombrarcarpeta', 'renamecarpeta'],
  reaccion: '📁',
  ...PLUGINS,
  descripcion: 'renombra la carpeta de una categoría de plugins',
  uso: 'renombrarcarpeta <categoría> <nueva>',
  ejecutar: async (m) => {
    const actual = categoriaValida(m.args[0])
    const nueva = categoriaValida(m.args[1])
    if (!actual || !nueva) return m.reply('Uso: renombrarcarpeta <categoría> <nueva>')
    const origen = rutaDeRelativo(actual)
    if (!origen || !fs.existsSync(origen)) return m.reply('No encontré esa categoría.')
    if (actual === nueva) return m.reply('Ese ya es su nombre.')
    const destino = rutaDeRelativo(nueva)
    if (!destino || fs.existsSync(destino)) return m.reply(`Ya existe una categoría llamada ${nueva}.`)
    const rutas = (await archivosDe(actual)).filter(esPluginCargable).map((f) => rutaDeRelativo(path.join(actual, f)))
    for (const ruta of rutas) await descargar(ruta)
    await fs.promises.rename(origen, destino)
    const nuevas = (await archivosDe(nueva)).filter(esPluginCargable).map((f) => rutaDeRelativo(path.join(nueva, f)))
    let ok = 0
    for (const ruta of nuevas) if (await cargar(ruta)) ok++
    return m.reply(`✅ Categoría ${actual} → ${nueva}: ${ok}/${nuevas.length} plugins recargados.`)
  }
}
