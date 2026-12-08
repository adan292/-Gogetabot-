// Zyrix Bot © Axelix09
import { tarjeta } from '../../src/ui.js'
import { objetivo, identidad, fotoPerfil, candidatosFoto, conTope, FOTO_DEFECTO } from '../../src/util.js'
import { total, dinero } from '../../src/economia.js'
import { grupo } from '../../src/settings.js'
import { bot } from '../../src/contexto.js'

export default {
  nombres: ['perfil'],
  reaccion: '👤',
  descripcion: 'datos y foto de un usuario',
  uso: 'perfil [@user]',
  categoria: 'utilidad',
  ejecutar: async (m) => {
    const quien = objetivo(m) || m.sender
    const id = identidad(bot.sock, quien)
    const num = id || quien.split('@')[0].split(':')[0]
    const p = m.isGroup ? await conTope(bot.sock.groups.participant(m.chat, quien), 5000) : null
    const lineas = [`📱 Número: ${num}`]
    if (quien === m.sender && m.pushName) lineas.unshift(`👤 Nombre: ${m.pushName}`)
    const pnJid = p?.jid || p?.phoneNumber || `${num}@s.whatsapp.net`
    const [bio, url] = await Promise.all([
      Promise.all([
        conTope(bot.sock.fetchStatus(pnJid), 4000),
        conTope(bot.sock.fetchStatus(quien), 4000)
      ]).then((b) => b.find(Boolean)),
      fotoPerfil(bot.sock, quien, [...candidatosFoto(p), pnJid, p?.lid, id && `${id}@s.whatsapp.net`])
    ])
    if (p) {
      lineas.push(`🛡️ Rol: ${p.isSuperAdmin || p.isOwner ? 'creador' : p.isAdmin ? 'admin' : 'miembro'}`)
      const claveWarn = String(p?.id || quien).replace(/:\d+@/, '@')
      const warns = grupo(m.chat).warns?.[claveWarn]
      if (warns) lineas.push(`⚠️ Advertencias: ${warns}/${grupo(m.chat).maxWarns || bot.config.advertenciasMax}`)
    }
    if (bio?.status) lineas.push(`📜 Bio: ${String(bio.status).slice(0, 80)}`)
    const plata = total(id)
    if (plata) lineas.push(`💰 Monedas: ${dinero(plata)}`)
    if (bot.config.duenos.includes(num)) lineas.push('👑 Dueño del bot')
    const texto = tarjeta('Perfil', lineas)
    const caption = url === FOTO_DEFECTO ? `${texto}\n\n> sin foto de perfil, va la clásica` : texto
    await bot.sock.sendImage(m.chat, { url }, { caption, quoted: m.event }).catch(() => m.reply(texto))
  }
}
