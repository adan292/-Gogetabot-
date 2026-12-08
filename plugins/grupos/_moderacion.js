// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba, negrita } from '../../src/ui.js'
import { objetivo, miembro, usuario } from '../../src/util.js'
import { sock, cfg, g } from '../../src/contexto.js'

export const ADMIN = { soloGrupo: true, soloAdmin: true, botAdmin: true, categoria: 'grupos' }

export const SOLO_ADMIN = { soloGrupo: true, soloAdmin: true, categoria: 'grupos' }

export const SOLO_GRUPO = { soloGrupo: true, categoria: 'grupos' }

export const VENTANA = 6000

export const noop = () => {}

export const jidLimpio = (jid) => String(jid || '').replace(/:\d+@/, '@')

export const esBot = (jid) => {
  const me = sock.auth.state.creds.me
  return [me?.id, me?.lid].filter(Boolean).some((x) => usuario(x) === usuario(jid))
}

export const destino = async (m, { permitirAdmin = false, uso }) => {
  const quien = await miembro(m, objetivo(m))
  if (!quien) {
    await m.reply(`Mencioná a alguien del grupo o respondé a su mensaje: ${uso}`)
    return null
  }
  if (esBot(quien.jid)) {
    await m.reply('Conmigo no 😅')
    return null
  }
  if (!permitirAdmin && quien.participante.isAdmin) {
    await m.reply('No puedo hacer eso con un admin 🛡️')
    return null
  }
  return quien
}

export const advertir = (chat, clave) => {
  const a = grupo(chat)
  const max = a.maxWarns || cfg.advertenciasMax
  const warns = { ...(a.warns || {}) }
  const n = (warns[clave] || 0) + 1
  const expulsar = n >= max
  if (expulsar) delete warns[clave]
  else warns[clave] = n
  cambiar(chat, 'warns', Object.keys(warns).length ? warns : undefined)
  return { n, max, expulsar }
}

export const sancionar = async (chat, jid, motivo) => {
  const r = advertir(chat, jidLimpio(jid))
  let texto = `⚠️ ${arroba(jid)}: ${motivo}\nAdvertencias: ${negrita(`${r.n}/${r.max}`)}`
  if (r.expulsar) {
    const ok = await g.kick(chat, jid).then(() => true).catch(() => false)
    texto += ok ? '\n🚪 Llegó al máximo y fue expulsado.' : '\n🚪 Llegó al máximo, pero no pude expulsarlo (necesito ser admin).'
  }
  await sock.sendText(chat, texto, { mentions: [jid] }).catch(noop)
  return r
}

export const rafagas = new Map()

const jidSolicitud = (r) => r.jid || r.phone_number

const verbo = (accion) => (accion === 'approve' ? 'aprobar' : 'rechazar')

export const solicitudes = (accion, texto) => async (m) => {
  const lista = await g.requests(m.chat).catch(() => [])
  if (!lista.length) return m.reply('No hay solicitudes pendientes 🎉')
  const pedido = (m.args[0] || '').toLowerCase()
  const n = pedido.replace(/\D/g, '')
  const elegidas = pedido === 'todas' ? lista : n.length >= 8 ? lista.filter((r) => usuario(jidSolicitud(r)) === n) : []
  if (!elegidas.length) return m.reply(`Uso: ${m.command} todas | ${m.command} 5491122334455`)
  const res = await g[accion](m.chat, elegidas.map(jidSolicitud).filter(Boolean)).catch(() => [])
  const ok = res.filter((r) => String(r.status) === '200')
  const fallaron = elegidas.length - ok.length
  if (!ok.length) return m.reply(`❌ No pude ${verbo(accion)} ninguna solicitud. Confirmá que soy admin del grupo y que siguen pendientes.`)
  const aviso = fallaron ? `\n⚠️ ${fallaron} no se ${fallaron > 1 ? 'procesaron' : 'procesó'} (ya no ${fallaron > 1 ? 'están' : 'está'} pendiente${fallaron > 1 ? 's' : ''}).` : ''
  return m.reply(`${texto} ${ok.length} solicitud${ok.length > 1 ? 'es' : ''}.${aviso}`)
}

export const modoGrupo = (nombre, descripcion, uso, valores, accion, emoji = '⚙️') => ({
  nombres: nombre,
  reaccion: emoji,
  ...ADMIN,
  descripcion,
  uso,
  ejecutar: async (m) => {
    const v = m.args[0]?.toLowerCase()
    if (!(v in valores)) return m.reply(`Uso: ${uso}`)
    await accion(m.chat, valores[v])
    return m.reply('✅ Listo.')
  }
})
