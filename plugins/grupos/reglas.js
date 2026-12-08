// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { negrita, chica, fuenteTitulo } from '../../src/ui.js'
import { SOLO_GRUPO } from './_moderacion.js'

export default {
  nombres: ['reglas'],
  reaccion: '📜',
  ...SOLO_GRUPO,
  descripcion: 'reglas del grupo',
  ejecutar: (m) => {
    const reglas = grupo(m.chat).reglas
    return m.reply(reglas ? `📜 ${negrita(fuenteTitulo('Reglas del grupo'))}\n\n${reglas}` : chica('Este grupo todavía no tiene reglas. Los admins pueden usar setreglas.'))
  }
}