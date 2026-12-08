// Zyrix Bot © Axelix09
import os from 'node:os'
import { tarjeta, duracion } from '../../src/ui.js'
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['info', 'estado'],
  reaccion: 'ℹ️',
  descripcion: 'estado y recursos',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const ram = (process.memoryUsage().rss / 1048576).toFixed(0)
    return m.reply(tarjeta('Estado del bot', [
      `⏱️ Activo: ${duracion(Date.now() - bot.startedAt)}`,
      `🧠 RAM: ${ram} MB de ${(os.totalmem() / 1073741824).toFixed(1)} GB`,
      `🟢 Node: ${process.version}`,
      `📦 Comandos: ${bot.list().length}`
    ]))
  }
}
