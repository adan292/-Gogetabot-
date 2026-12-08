// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { tarjeta, negrita } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { SOLO_ADMIN } from './_moderacion.js'

const MAX_PALABRAS = 100

export default {
  nombres: ['palabra'],
  reaccion: '🔤',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'gestiona el filtro de palabras',
  uso: 'palabra add|del|lista texto',
  ejecutar: (m) => {
    const accion = m.args[0]?.toLowerCase()
    const texto = normalizar(m.args.slice(1).join(' ')).trim()
    const palabras = grupo(m.chat).palabras || []
    if (accion === 'lista') return m.reply(palabras.length ? tarjeta('Palabras prohibidas', palabras.map((p) => `• ${p}`)) : 'No hay palabras prohibidas.')
    if (!['add', 'del'].includes(accion) || !texto) return m.reply('Uso: palabra add insulto | palabra del insulto | palabra lista\n_Activalo con: filtro on_')
    if (accion === 'add') {
      if (palabras.includes(texto)) return m.reply('Ya estaba en la lista.')
      if (palabras.length >= MAX_PALABRAS) return m.reply(`Máximo ${MAX_PALABRAS} palabras.`)
      cambiar(m.chat, 'palabras', [...palabras, texto])
      return m.reply(`🚫 Agregada: ${negrita(texto)}`)
    }
    if (!palabras.includes(texto)) return m.reply('Esa palabra no está en la lista.')
    const resto = palabras.filter((p) => p !== texto)
    cambiar(m.chat, 'palabras', resto.length ? resto : undefined)
    return m.reply(`✅ Quitada: ${negrita(texto)}`)
  }
}
