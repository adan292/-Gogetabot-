// Zyrix Bot © Axelix09
import { identidad, hoyLocal } from '../../src/util.js'
import { negrita, barra, chica, fuenteTitulo } from '../../src/ui.js'
import { sock, cfg } from '../../src/contexto.js'

export default {
  nombres: ['suerte'],
  reaccion: '🍀',
  descripcion: 'tu suerte del día (no cambia hasta mañana)',
  categoria: 'diversion',
  ejecutar: (m) => {
    const hoy = hoyLocal(cfg.zonaHoraria)
    const clave = `${identidad(sock, m.sender)}|${hoy}`
    let h = 7
    for (const c of clave) h = (h * 33 + c.charCodeAt(0)) % 101
    const msg = h < 25 ? 'Hoy andá con cuidado 😬' : h < 60 ? 'Un día normalito 🙂' : h < 85 ? 'Hoy te sonríe la suerte 🍀' : '¡Día soñado! Aprovechalo 🌟'
    return m.reply(`🍀 ${negrita(fuenteTitulo('Tu suerte de hoy'))}\n${barra(h)} ${negrita(`${h}%`)}\n${chica(msg)}`)
  }
}