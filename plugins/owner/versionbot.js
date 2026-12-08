// Zyrix Bot © Axelix09
import { readFileSync } from 'node:fs'
import { tarjeta, duracion } from '../../src/ui.js'
import { cfg } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

const versionZyrix = (() => {
  try {
    return JSON.parse(readFileSync(new URL('../../node_modules/@axel-dev09/zyrix/package.json', import.meta.url), 'utf8')).version
  } catch {
    return '?'
  }
})()

export default {
  nombres: ['versionbot', 'runtime'],
  reaccion: 'ℹ️',
  ...OWNER,
  descripcion: 'muestra la versión del runtime',
  ejecutar: (m) => m.reply(tarjeta('Runtime', [
    `🤖 ${cfg.nombre || 'Zyrix Bot'}`,
    `📚 Zyrix v${versionZyrix}`,
    `🟢 Node.js ${process.version}`,
    `💻 ${process.platform} ${process.arch}`,
    `🕒 Uptime: ${duracion(process.uptime() * 1000)}`
  ]))
}
