// Zyrix Bot © Axelix09
import { negrita, recortar, duracion, chica, fuenteTitulo } from '../../src/ui.js'
import { propios } from './_herramientas.js'

export default {
  nombres: ['recordatorios', 'misrecordatorios'],
  reaccion: '⏰',
  descripcion: 'tus recordatorios pendientes',
  categoria: 'utilidad',
  ejecutar: (m) => {
    const lista = propios(m)
    if (!lista.length) return m.reply(chica('No tenés recordatorios pendientes 🙂'))
    return m.reply(`⏰ ${negrita(fuenteTitulo('Tus recordatorios'))}\n\n${lista.map((r, i) => `${i + 1}. ${chica(`en ${duracion(Math.max(r.en - Date.now(), 0))}: ${recortar(r.texto, 60)}`)}`).join('\n')}`)
  }
}