// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { bot } from '../../src/contexto.js'
import { PLUGINS, CARPETA_PLUGINS, resolverPlugin, detalle } from './_plugins.js'

export default {
  nombres: ['infoplugin', 'plugininfo'],
  reaccion: 'ℹ️',
  ...PLUGINS,
  descripcion: 'muestra los datos y el estado de un plugin',
  uso: 'infoplugin <comando|categoría/nombre>',
  ejecutar: async (m) => {
    const objetivo = String(m.args[0] || '').trim()
    if (!objetivo) return m.reply('Uso: infoplugin <comando|categoría/nombre>')
    const ruta = resolverPlugin(objetivo)
    if (!ruta) return m.reply('No encontré ese plugin.')
    const clave = objetivo.toLowerCase().replace(/^[%/!]/, '')
    const entrada = bot.names.get(clave) || bot.commands.get(clave)
    const info = await detalle(ruta)
    const datos = [
      `📄 plugins/${info.relativo}`,
      `📏 ${info.kb} KB · ${info.lineas} líneas`,
      entrada ? `🗂️ Comandos: ${entrada.names?.join(', ') || entrada.id}` : '⚠️ No está cargado como comando',
      entrada ? `🏷️ Categoría: ${entrada.category || 'sin categoría'}` : null,
      entrada?.cooldown != null ? `⏱️ Cooldown: ${entrada.cooldown}s` : null,
      entrada ? `🔒 Owner: ${entrada.owner ? 'sí' : 'no'} · Oculto: ${entrada.hidden ? 'sí' : 'no'}` : null,
      fs.existsSync(ruta) ? '💾 El archivo está en el disco' : '❌ El archivo ya no está en el disco'
    ].filter(Boolean)
    const comandos = [...bot.commands.values()].filter((e) => e.source === ruta).map((e) => e.id)
    if (comandos.length > 1) datos.push(`🧩 Origen común de: ${comandos.join(', ')}`)
    const carpeta = path.basename(path.dirname(ruta))
    if (carpeta !== path.basename(CARPETA_PLUGINS)) datos.push(`📁 Carpeta: ${carpeta}`)
    return m.reply(`🔎 ${datos.join('\n')}`)
  }
}
