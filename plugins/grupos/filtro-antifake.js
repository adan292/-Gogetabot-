// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { usuario } from '../../src/util.js'
import { sock, g } from '../../src/contexto.js'
import { noop } from './_gestion.js'

const alEntrar = async ({ id, action, participantsInfo }) => {
  if (action !== 'add') return
  const a = grupo(id)
  if (!a.antifake || !a.fakes?.length) return
  for (const p of participantsInfo || []) {
    const pn = usuario(p.phoneNumber)
    const otros = [p.jid, p.id].filter((x) => String(x || '').endsWith('@s.whatsapp.net')).map(usuario)
    const numeros = [pn, ...otros].filter(Boolean)
    if (!numeros.some((n) => a.fakes.some((f) => n.startsWith(f)))) continue
    const ok = await g.kick(id, p.id).then(() => true).catch(() => false)
    if (ok) await sock.sendText(id, `🚫 ${arroba(p.id)} fue sacado por el filtro anti-fake.`, { mentions: [p.id] }).catch(noop)
  }
}

export default {
  preparar: () => sock.on('group-participants.update', alEntrar),
  limpiar: () => sock.off('group-participants.update', alEntrar)
}