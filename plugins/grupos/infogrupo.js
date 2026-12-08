// Zyrix Bot © Axelix09
import { tarjeta, recortar } from '../../src/ui.js'
import { grupo } from '../../src/settings.js'
import { SOLO_GRUPO } from './_info.js'

export default {
  nombres: ['infogrupo', 'grupo'],
  reaccion: 'ℹ️',
  ...SOLO_GRUPO,
  descripcion: 'datos del grupo',
  ejecutar: async (m) => {
    const meta = await m.group()
    const admins = meta.participants.filter((p) => p.isAdmin).length
    const a = grupo(m.chat)
    const activas = [a.antilink && 'antilink', a.antienlaces && 'antienlaces', a.antispam && 'antispam', a.filtro && 'filtro', a.antifake && 'antifake', a.modoadmin && 'modo admin'].filter(Boolean)
    await m.reply(tarjeta(meta.subject || 'Grupo', [
      `👥 Miembros: ${meta.participants.length} (${admins} admins)`,
      `💬 Habla: ${meta.announce ? 'solo admins' : 'todos'}`,
      `⏱️ Temporales: ${meta.ephemeralDuration ? `${meta.ephemeralDuration / 86400} días` : 'no'}`,
      `🔐 Editar info: ${meta.restrict ? 'solo admins' : 'todos'}`,
      `🚪 Aprobación de ingreso: ${meta.joinApprovalMode ? 'sí' : 'no'}`,
      `🛡️ Protecciones: ${activas.length ? activas.join(', ') : 'ninguna'}`,
      meta.desc ? `📝 ${recortar(meta.desc, 120)}` : '📝 Sin descripción'
    ]))
  }
}
