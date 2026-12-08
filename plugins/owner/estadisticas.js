// Zyrix Bot © Axelix09
import os from 'node:os'
import { ajustes } from '../../src/global.js'
import { fichas } from '../../src/economia.js'
import { listaGrupos } from '../../src/util.js'
import { tarjeta, duracion } from '../../src/ui.js'
import { bot, sock } from '../../src/contexto.js'
import { OWNER } from './_sistema.js'

export default {
  nombres: ['estadisticas', 'estadísticas', 'stats'],
  reaccion: '📊',
  ...OWNER,
  descripcion: 'uso y estado general del bot',
  ejecutar: async (m) => {
    const grupos = await listaGrupos(sock).catch(() => [])
    const top = Object.entries(ajustes.usos).sort((a, b) => b[1] - a[1]).slice(0, 5)
    await m.reply(tarjeta('Estadísticas', [
      `⏱️ Activo: ${duracion(Date.now() - bot.startedAt)}`,
      `👥 Grupos: ${grupos.length}`,
      `🧑 Usuarios registrados: ${Object.keys(fichas).length}`,
      `📨 Comandos ejecutados: ${ajustes.total.toLocaleString('es-AR')}`,
      `🧠 RAM: ${(process.memoryUsage().rss / 1048576).toFixed(0)} MB de ${(os.totalmem() / 1073741824).toFixed(1)} GB`,
      `🔒 Modo: ${ajustes.modo}`,
      top.length ? `🔥 Más usados: ${top.map(([c, n]) => `${c} (${n})`).join(', ')}` : null
    ].filter(Boolean)))
  }
}
