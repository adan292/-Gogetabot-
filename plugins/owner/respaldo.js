// Zyrix Bot © Axelix09
import fs from 'node:fs'
import path from 'node:path'
import { guardarTodo } from '../../src/store.js'
import { CARPETA_DATABASE } from '../../src/rutas.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_avanzado.js'

export default {
  nombres: ['respaldo'],
  reaccion: '💾',
  ...OWNER,
  soloPrivado: true,
  descripcion: 'te manda los archivos de la base de datos (solo en privado)',
  ejecutar: async (m) => {
    guardarTodo()
    const carpeta = CARPETA_DATABASE
    const archivos = (await fs.promises.readdir(carpeta).catch(() => [])).filter((f) => f.endsWith('.json'))
    if (!archivos.length) return m.reply('Todavía no hay datos para respaldar.')
    for (const f of archivos) {
      await sock.sendDocument(m.chat, { path: path.join(carpeta, f) }, { fileName: f, mimetype: 'application/json', quoted: m.event }).catch(() => {})
    }
    await m.reply(`💾 Te mandé ${archivos.length} archivo${archivos.length > 1 ? 's' : ''} de datos.`)
  }
}
