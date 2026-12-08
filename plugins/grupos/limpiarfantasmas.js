// Zyrix Bot © Axelix09
import { actividad } from '../../src/actividad.js'
import { negrita } from '../../src/ui.js'
import { esBot, dormir } from '../../src/util.js'
import { sock, cfg, g } from '../../src/contexto.js'
import { ADMIN } from './_gestion.js'

const DIA = 86400000

const jidLimpio = (jid) => String(jid || '').replace(/:\d+@/, '@')

const fecha = (t) => new Date(t).toLocaleDateString('es-AR')

export default {
  nombres: ['limpiarfantasmas'],
  reaccion: '🧹',
  ...ADMIN,
  categoria: 'moderacion',
  descripcion: 'saca a quienes llevan días sin escribir (pide confirmación)',
  uso: 'limpiarfantasmas 30 confirmar',
  ejecutar: async (m) => {
    const dias = parseInt(m.args[0])
    if (!Number.isInteger(dias) || dias < 7 || dias > 365) return m.reply('Uso: limpiarfantasmas 30 confirmar\n_Días entre 7 y 365. Sin "confirmar" solo te muestro cuántos son._')
    const datos = actividad.datos[m.chat]
    if (!datos) return m.reply('Todavía no tengo datos de actividad en este grupo.')
    if (Date.now() - datos.desde < dias * DIA) return m.reply(`Solo llevo registro desde ${fecha(datos.desde)}, así que todavía no puedo saber quién lleva ${dias} días sin escribir. Probá con menos días.`)
    const limite = Date.now() - dias * DIA
    const meta = await m.group()
    const ids = meta.participants
      .filter((p) => !esBot(sock, p.id) && !p.isAdmin && !((datos.u[jidLimpio(p.id)]?.[1] || 0) > limite))
      .map((p) => p.id)
    if (!ids.length) return m.reply(`Nadie lleva más de ${dias} días sin escribir 🎉`)
    if (!m.args.includes('confirmar')) return m.reply(`👻 Hay ${negrita(ids.length)} miembros sin escribir hace ${dias}+ días (sin contar admins).\nPara sacarlos: limpiarfantasmas ${dias} confirmar`)
    let sacados = 0
    for (let i = 0; i < ids.length; i += 5) {
      const tanda = ids.slice(i, i + 5)
      if (await g.kick(m.chat, tanda).then(() => true).catch(() => false)) sacados += tanda.length
      await dormir(cfg.pausaBorrado ?? 400)
    }
    return m.say(`🧹 Saqué a ${negrita(sacados)} de ${ids.length} fantasmas.`)
  }
}
