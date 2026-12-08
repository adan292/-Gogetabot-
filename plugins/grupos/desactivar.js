// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { negrita } from '../../src/ui.js'
import { normalizar } from '../../src/util.js'
import { SOLO_ADMIN, BLOQUEABLES } from './_gestion.js'

export default {
  nombres: ['desactivar'],
  reaccion: '⛔',
  ...SOLO_ADMIN,
  categoria: 'ajustes',
  descripcion: 'apaga una categoría de comandos en el grupo',
  uso: 'desactivar juegos|diversion|reacciones|descargas|economia|utilidad',
  ejecutar: (m) => {
    const cat = normalizar(m.args[0] || '')
    if (!BLOQUEABLES.includes(cat)) return m.reply(`Uso: desactivar ${BLOQUEABLES.join('|')}`)
    const apagadas = new Set(grupo(m.chat).categoriasOff || [])
    apagadas.add(cat)
    cambiar(m.chat, 'categoriasOff', [...apagadas])
    return m.reply(`🚫 Desactivé los comandos de ${negrita(cat)} para los miembros. Los admins pueden seguir usándolos.`)
  }
}
