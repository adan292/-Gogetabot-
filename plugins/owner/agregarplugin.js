// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { PLUGINS, CARPETA_PLUGINS, MAX_CODIGO, destinoDe, categoriaValida, rutaDeRelativo, cargar } from './_plugins.js'

const codigoDe = async (m) => {
  const ctx = m.hasMedia ? m : m.getQuoted?.()
  if (ctx?.media) {
    const archivo = await ctx.download().catch(() => null)
    if (!archivo?.byteLength) return { error: 'El archivo llegó vacío o no se pudo leer.' }
    return { codigo: Buffer.from(archivo) }
  }
  const texto = ctx?.text
  if (typeof texto === 'string' && texto.trim()) return { codigo: Buffer.from(texto, 'utf8') }
  return { error: 'Respondé a un mensaje con el código del plugin o a un archivo .js.' }
}

export default {
  nombres: ['agregarplugin', 'addplugin', 'instalarplugin'],
  reaccion: '📥',
  ...PLUGINS,
  descripcion: 'crea un plugin desde un código respondido y lo carga al instante',
  uso: 'agregarplugin <categoría/nombre> (respondiendo al código o a un .js)',
  ejecutar: async (m) => {
    const destino = destinoDe(m.args[0] || '')
    if (!destino?.categoria) return m.reply('Uso: agregarplugin categoría/nombre (respondé al mensaje con el código o a un archivo .js)')
    const { codigo, error } = await codigoDe(m)
    if (error) return m.reply(error)
    if (codigo.byteLength > MAX_CODIGO) return m.reply(`El código supera el límite de ${MAX_CODIGO / 1024} KB.`)
    const categoria = categoriaValida(destino.categoria)
    const ruta = rutaDeRelativo(`${categoria}/${destino.archivo}.js`)
    if (!ruta) return m.reply('Ese nombre o categoría no es válido: usá letras, números, guiones o guiones bajos.')
    if (fs.existsSync(ruta)) return m.reply(`Ya existe plugins/${categoria}/${destino.archivo}.js. Usá recargarplugin o borralo primero.`)
    await fs.promises.mkdir(path.join(CARPETA_PLUGINS, categoria), { recursive: true })
    await fs.promises.writeFile(ruta, codigo)
    const ok = await cargar(ruta)
    if (!ok) return m.reply(`⚠️ Guardé plugins/${categoria}/${destino.archivo}.js pero falló al cargar; revisá la sintaxis y usá recargarplugin.`)
    return m.reply(`✅ Plugin agregado y activo en plugins/${categoria}/${destino.archivo}.js`)
  }
}
