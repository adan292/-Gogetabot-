// Zyrix Bot © Axelix09
import { arroba, negrita, fuenteTitulo } from '../../src/ui.js'
import { SOLO_GRUPO } from './_info.js'

export default {
  nombres: ['admins'],
  reaccion: '👥',
  ...SOLO_GRUPO,
  descripcion: 'lista los admins',
  ejecutar: async (m) => {
    const meta = await m.group()
    const ids = meta.participants.filter((p) => p.isAdmin).map((p) => p.id)
    await m.say(`👑 ${negrita(fuenteTitulo('Admins del grupo'))}\n\n${ids.map((i) => `▫️ ${arroba(i)}`).join('\n')}`, { mentions: ids })
  }
}