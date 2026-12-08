// Zyrix Bot © Axelix09
import { arroba, negrita, chica, fuenteTitulo } from '../../src/ui.js'

export default {
  nombres: ['tagadmins', 'llamaradmins'],
  reaccion: '📣',
  soloGrupo: true,
  categoria: 'grupos',
  descripcion: 'menciona a los admins del grupo',
  uso: 'tagadmins [mensaje]',
  espera: 30,
  ejecutar: async (m) => {
    const meta = await m.group()
    const ids = meta.participants.filter((p) => p.isAdmin).map((p) => p.id)
    if (!ids.length) return m.reply(chica('No encontré admins en este grupo.'))
    const motivo = m.argText ? `\n${chica(m.argText.slice(0, 200))}` : ''
    return m.say(`📣 ${negrita(fuenteTitulo('Llamando a los admins'))}${motivo}\n\n${ids.map((i) => `▫️ ${arroba(i)}`).join('\n')}`, { mentions: ids })
  }
}