// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { tarjeta, negrita } from '../../src/ui.js'
import { SOLO_ADMIN } from './_gestion.js'

const MAX_FAKES = 30

export default {
  nombres: ['fakes'],
  reaccion: '🕵️',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'prefijos de país que el anti-fake saca al entrar',
  uso: 'fakes add|del|lista prefijo',
  ejecutar: (m) => {
    const accion = m.args[0]?.toLowerCase()
    const prefijo = (m.args[1] || '').replace(/\D/g, '')
    const lista = grupo(m.chat).fakes || []
    if (accion === 'lista') return m.reply(lista.length ? tarjeta('Prefijos bloqueados', lista.map((p) => `• +${p}`)) : 'No hay prefijos bloqueados.')
    if (!['add', 'del'].includes(accion) || !prefijo || prefijo.length > 4) return m.reply('Uso: fakes add 212 | fakes del 212 | fakes lista\n_Activalo con: antifake on_')
    if (accion === 'add') {
      if (lista.includes(prefijo)) return m.reply('Ya estaba en la lista.')
      if (lista.length >= MAX_FAKES) return m.reply(`Máximo ${MAX_FAKES} prefijos.`)
      cambiar(m.chat, 'fakes', [...lista, prefijo])
      return m.reply(`🚫 Bloqueado el prefijo ${negrita(`+${prefijo}`)}`)
    }
    if (!lista.includes(prefijo)) return m.reply('Ese prefijo no está en la lista.')
    const resto = lista.filter((p) => p !== prefijo)
    cambiar(m.chat, 'fakes', resto.length ? resto : undefined)
    return m.reply(`✅ Quitado el prefijo ${negrita(`+${prefijo}`)}`)
  }
}
