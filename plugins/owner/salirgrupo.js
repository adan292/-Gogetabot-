// Zyrix Bot © Axelix09
import { listaGrupos } from '../../src/util.js'
import { recortar, negrita } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

export default {
  nombres: ['salirgrupo'],
  reaccion: '🚪',
  ...OWNER,
  descripcion: 'sale de un grupo por su número de la lista',
  uso: 'salirgrupo 3',
  ejecutar: async (m) => {
    const lista = await listaGrupos(sock)
    const destino = lista[parseInt(m.args[0]) - 1]
    if (!destino) return m.reply('Uso: salirgrupo 3\n_El número es el de la lista de grupos._')
    await sock.sendText(destino.id, '👋 Chau, me voy del grupo.').catch(() => {})
    await sock.groups.leave(destino.id)
    await m.reply(`🚪 Salí de ${negrita(recortar(destino.subject || destino.id, 40))}.`)
  }
}
