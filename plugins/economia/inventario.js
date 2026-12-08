// Zyrix Bot © Axelix09
import { cuantosItems, boostResto, vipResto, carcelResto, motivoCarcel, fichas } from '../../src/economia.js'
import { chica, duracion, negrita } from '../../src/ui.js'
import { CAT, yo, titulo } from './_economia.js'

export default {
  nombres: ['inventario', 'items', 'inv'],
  reaccion: '🎒',
  ...CAT,
  descripcion: 'tus ítems y mejoras activas',
  ejecutar: (m) => {
    const id = yo(m)
    const f = fichas[id] || {}
    const lineas = []
    lineas.push(`🛡️ Escudos de racha ▸ ${negrita(String(cuantosItems(id, 'escudo')))}`)
    lineas.push(`⚔️ Espadas de duelo ▸ ${negrita(String(cuantosItems(id, 'espada')))}`)
    lineas.push(`🧪 Pociones de vida ▸ ${negrita(String(cuantosItems(id, 'pocion')))}`)
    lineas.push(`⚡ Boost x2 ▸ ${boostResto(id) ? negrita(duracion(boostResto(id))) : chica('inactivo')}`)
    lineas.push(`🎫 Pase VIP ▸ ${vipResto(id) ? negrita(duracion(vipResto(id))) : chica('inactivo')}`)
    const encierro = carcelResto(id)
    if (encierro) lineas.push(`🚔 Cárcel ▸ ${negrita(duracion(encierro))} ${chica(`(${motivoCarcel(id) || 'detenido'})`)}`)
    if (!f.items && !f.boostHasta && !f.vipHasta && !encierro) {
      return m.reply(`${titulo('🎒', 'INVENTARIO', 'vacío')}\n${chica('Nada por acá. Mirá la tienda con')} ${negrita('tienda')} 🏪`)
    }
    return m.reply(`${titulo('🎒', 'INVENTARIO')}\n${lineas.join('\n')}`)
  }
}
