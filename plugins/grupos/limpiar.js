// Zyrix Bot © Axelix09
import { arroba } from '../../src/ui.js'
import { objetivo, mismo, dormir } from '../../src/util.js'
import { sock, cfg } from '../../src/contexto.js'
import { ADMIN, recientes } from './_gestion.js'

export default {
  nombres: ['limpiar', 'purgar'],
  reaccion: '🧹',
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'borra los últimos mensajes (o los de alguien)',
  uso: 'limpiar [cantidad] [@user]',
  ejecutar: async (m) => {
    const quien = objetivo(m)
    const pedido = parseInt(m.args.find((a) => /^\d{1,3}$/.test(a)))
    const cuantos = Math.min(Math.max(pedido || 10, 1), 30)
    const guardados = recientes.get(m.chat) || []
    const lista = guardados.filter((e) => e.id !== m.id && (!quien || mismo(sock, e.de, quien))).slice(-cuantos).reverse()
    if (!lista.length) return m.reply('No tengo mensajes recientes para borrar 🤷\n_Solo veo los que llegaron mientras estoy conectado._')
    let borrados = 0
    for (const e of lista) {
      if (await sock.sendDelete(m.chat, e.key).then(() => true).catch(() => false)) borrados++
      await dormir(cfg.pausaBorrado ?? 400)
    }
    recientes.set(m.chat, guardados.filter((e) => !lista.includes(e)))
    return m.say(`🧹 Borré ${borrados} mensaje${borrados === 1 ? '' : 's'}${quien ? ` de ${arroba(quien)}` : ''}.`, { mentions: quien ? [quien] : [] })
  }
}