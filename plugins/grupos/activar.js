// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { tarjeta, negrita, cursiva } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { SOLO_ADMIN, BLOQUEABLES } from './_gestion.js'

export default {
  nombres: ['activar'],
  reaccion: '🔛',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'vuelve a prender una categoría (sin datos muestra el estado)',
  uso: 'activar [categoría]',
  ejecutar: (m) => {
    const apagadas = grupo(m.chat).categoriasOff || []
    const cat = normalizar(m.args[0] || '')
    if (!cat) {
      return m.reply(`${tarjeta('Categorías', BLOQUEABLES.map((c) => `${apagadas.includes(c) ? '🚫' : '✅'} ${c}`))}\n${cursiva('Cambialas con: activar <categoría> o desactivar <categoría>')}`)
    }
    if (!apagadas.includes(cat)) return m.reply('Esa categoría ya está activa 🙂')
    const resto = apagadas.filter((c) => c !== cat)
    cambiar(m.chat, 'categoriasOff', resto.length ? resto : undefined)
    return m.reply(`✅ Volvieron los comandos de ${negrita(cat)}.`)
  }
}
