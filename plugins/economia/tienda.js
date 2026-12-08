// Zyrix Bot © Axelix09
import { APILABLES, ITEMS, comprarItem, saldo, dinero } from '../../src/economia.js'
import { chica } from '../../src/ui.js'
import { CAT, yo, libro, titulo, num } from './_economia.js'

const CLAVES = Object.keys(ITEMS)

export default {
  nombres: ['tienda', 'shop'],
  reaccion: '🏪',
  ...CAT,
  descripcion: 'tienda de ítems de la economía',
  uso: 'tienda | tienda comprar escudo|boost|vip',
  ejecutar: (m) => {
    const id = yo(m)
    const sub = m.args[0]?.toLowerCase()
    const clave = m.args[1]?.toLowerCase()
    if (sub === 'comprar' || sub === 'buy') {
      const item = ITEMS[clave]
      if (!item) return m.reply(`Uso: tienda comprar ${CLAVES.join('|')}`)
      const comprado = comprarItem(id, clave)
      if (!comprado) {
        if (APILABLES[clave] && saldo(id) >= item.precio) return m.reply(chica(`Ya tenés ${APILABLES[clave]}, es el máximo.`))
        return m.reply(`No te alcanza. Cuesta ${dinero(item.precio)} y tenés ${dinero(saldo(id))}.`)
      }
      return m.reply(`${titulo(item.icono, 'COMPRADO', item.nombre)}\n> ${chica(item.detalle)}\n${item.icono} ${chica('Precio')} ▸ ${dinero(item.precio)}\n💼 ${chica('Saldo')} ▸ ${dinero(saldo(id))}`)
    }
    const filas = CLAVES.map((c) => [`${ITEMS[c].icono} ${ITEMS[c].nombre}`, num(ITEMS[c].precio)])
    return m.reply(`${libro(titulo('🏪', 'TIENDA', `tu saldo ${num(saldo(id))}`), filas)}\n${chica(`Comprá con: tienda comprar ${CLAVES.join('|')}`)}\n${CLAVES.map((c) => `${ITEMS[c].icono} ${chica(ITEMS[c].detalle)}`).join('\n')}`)
  }
}
