// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { negrita } from '../../src/ui.js'
import { hoyLocal } from '../../src/util.js'
import { CAT } from './_codigos.js'

const DIA_MS = 86400000

const aFecha = (texto) => {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia))
}

export default {
  nombres: ['faltan', 'cuentaregresiva'],
  reaccion: '⏳',
  ...CAT,
  descripcion: 'cuántos días faltan para una fecha',
  uso: 'faltan 25/12',
  ejecutar: (m) => {
    const f = /^(\d{1,2})[/\-.](\d{1,2})(?:[/\-.](\d{4}))?$/.exec(m.args[0] || '')
    if (!f) return m.reply('Uso: faltan 25/12 (o faltan 31/12/2027)')
    const [dia, mes] = [Number(f[1]), Number(f[2])]
    const hoy = aFecha(hoyLocal(cfg.zonaHoraria))
    let anio = f[3] ? Number(f[3]) : hoy.getUTCFullYear()
    let objetivo = new Date(Date.UTC(anio, mes - 1, dia))
    if (objetivo.getUTCMonth() !== mes - 1 || objetivo.getUTCDate() !== dia) return m.reply('Esa fecha no es válida 🤔')
    if (!f[3] && objetivo < hoy) {
      anio++
      objetivo = new Date(Date.UTC(anio, mes - 1, dia))
      if (objetivo.getUTCMonth() !== mes - 1) return m.reply('Esa fecha no es válida 🤔')
    }
    const dias = Math.round((objetivo - hoy) / DIA_MS)
    const nombre = objetivo.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    if (dias === 0) return m.reply(`🎉 ¡Es hoy! ${negrita(nombre)}`)
    if (dias < 0) return m.reply(`📅 ${negrita(nombre)} fue hace ${-dias} día${dias === -1 ? '' : 's'}.`)
    return m.reply(`📅 Faltan ${negrita(`${dias} día${dias === 1 ? '' : 's'}`)} para el ${nombre}.`)
  }
}
