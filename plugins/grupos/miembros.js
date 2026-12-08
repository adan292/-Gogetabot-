// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'

export default {
  nombres: ['miembros', 'cantidad'],
  reaccion: '👥',
  soloGrupo: true,
  categoria: 'grupos',
  descripcion: 'cuántos miembros y admins tiene el grupo',
  ejecutar: async (m) => {
    const meta = await m.group()
    const admins = meta.participants.filter((p) => p.isAdmin).length
    return m.reply(tarjeta(meta.subject || 'Grupo', [
      `👥 Miembros: ${meta.participants.length}`,
      `🛡️ Admins: ${admins}`,
      `🙂 Resto: ${meta.participants.length - admins}`
    ]))
  }
}
