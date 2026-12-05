// Zyrix Bot © Axelix09
import { tarjeta, duracion } from '../../src/ui.js'
import { cfg } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['versionbot', 'runtime'],
  ...OWNER,
  descripcion: 'muestra la versión del runtime',
  ejecutar: (m) => m.reply(tarjeta('Runtime', [
    `🤖 ${cfg.nombre || 'Zyrix Bot'}`,
    `🟢 Node.js ${process.version}`,
    `💻 ${process.platform} ${process.arch}`,
    `🕒 Uptime: ${duracion(process.uptime() * 1000)}`
  ]))
}
