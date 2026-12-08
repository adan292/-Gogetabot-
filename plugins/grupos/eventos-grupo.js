// Zyrix Bot © Axelix09
import { grupo, cambiar } from '../../src/settings.js'
import { arroba, chica } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { sock, g } from '../../src/contexto.js'
import { noop, esBot } from './_moderacion.js'

const adminsDe = async (id) => {
  const meta = await sock.groupMetadata(id).catch(() => null)
  return new Set((meta?.participants || []).filter((p) => p.admin).flatMap((p) => [p.id, p.jid, p.lid]).filter(Boolean).map(usuario))
}

const quitarBan = (id, ids) => {
  const resto = (grupo(id).baneados || []).filter((b) => !b.ids.some((x) => ids.includes(x)))
  cambiar(id, 'baneados', resto.length ? resto : undefined)
}

const alCambiar = async ({ id, action, participants, participantsInfo, author }) => {
  const a = grupo(id)
  if (action === 'add' && a.baneados?.length) {
    const admins = await adminsDe(id)
    for (const p of participantsInfo || []) {
      const ids = [p.id, p.jid, p.phoneNumber, p.lid].filter(Boolean).map(usuario)
      if (!a.baneados.some((b) => b.ids.some((x) => ids.includes(x)))) continue
      const autor = usuario(author)
      if (autor && (admins.has(autor) || esBot(author))) {
        quitarBan(id, ids)
        await sock.sendText(id, `🔓 ${arroba(p.id)} ${chica('vuelve al grupo: lo re-agregó un admin, así que queda desbaneado.')}`, { mentions: [p.id] }).catch(noop)
        continue
      }
      const ok = await g.kick(id, p.id).then(() => true).catch(() => false)
      if (ok) await sock.sendText(id, `🔨 ${arroba(p.id)} está baneado y fue sacado.`, { mentions: [p.id] }).catch(noop)
    }
    return
  }
  if (!a.avisos || !['promote', 'demote'].includes(action)) return
  const texto = action === 'promote'
    ? `🛡️ ${participants.map(arroba).join(', ')} ahora ${participants.length > 1 ? 'son admins' : 'es admin'}.`
    : `⬇️ ${participants.map(arroba).join(', ')} ya no ${participants.length > 1 ? 'son admins' : 'es admin'}.`
  await sock.sendText(id, texto, { mentions: [...participants, author].filter(Boolean) }).catch(noop)
}

export default {
  preparar: () => sock.on('group-participants.update', alCambiar),
  limpiar: () => sock.off('group-participants.update', alCambiar)
}