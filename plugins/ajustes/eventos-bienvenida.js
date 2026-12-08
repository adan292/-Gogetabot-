// Zyrix Bot © Axelix09
import { grupo } from '../../src/settings.js'
import { arroba } from '../../src/ui.js'
import { esBot, usuario, fotoPerfil, candidatosFoto } from '../../src/util.js'
import { sock, cfg } from '../../src/contexto.js'

const esBloqueadoAlEntrar = (a, p) => {
  if (a.baneados?.length) {
    const ids = [p.id, p.jid, p.phoneNumber, p.lid].filter(Boolean).map(usuario)
    if (a.baneados.some((b) => b.ids.some((x) => ids.includes(x)))) return true
  }
  if (a.antifake && a.fakes?.length) {
    const pn = usuario(p.phoneNumber)
    const otros = [p.jid, p.id].filter((x) => String(x || '').endsWith('@s.whatsapp.net')).map(usuario)
    if ([pn, ...otros].filter(Boolean).some((n) => a.fakes.some((f) => n.startsWith(f)))) return true
  }
  return false
}

const candidatosDe = (jid, info) =>
  candidatosFoto(info?.find((x) => x.id === jid || x.jid === jid || x.lid === jid))

const avisos = new Map()

const alCambiar = async ({ id, action, participants, participantsInfo }) => {
  if (!['add', 'remove', 'leave'].includes(action)) return
  const ahora = Date.now()
  const clave = `${id}|${action === 'add' ? 'entra' : 'sale'}|${[...(participants || [])].sort().join(',')}`
  if (ahora - (avisos.get(clave) || 0) < 30000) return
  avisos.set(clave, ahora)
  if (avisos.size > 200) {
    for (const [k, t] of avisos) {
      if (ahora - t > 120000) avisos.delete(k)
    }
  }
  const a = grupo(id)
  const activa = action === 'add' ? a.bienvenida : a.despedida ?? a.bienvenida
  if (!activa) return
  let elegibles = (participants || []).filter((jid) => !esBot(sock, jid))
  if (action === 'add' && participantsInfo?.length) {
    const bloqueados = new Set(participantsInfo.filter((p) => esBloqueadoAlEntrar(a, p)).map((p) => p.id))
    elegibles = elegibles.filter((jid) => !bloqueados.has(jid))
  }
  if (!elegibles.length) return
  const plantilla = action === 'add' ? a.textoBienvenida || cfg.bienvenida : a.textoDespedida || cfg.despedida
  const [meta, foto] = await Promise.all([
    sock.groupMetadata(id).catch(() => null),
    fotoPerfil(sock, elegibles[0], candidatosDe(elegibles[0], participantsInfo))
  ])
  const texto = plantilla
    .replaceAll('{usuario}', elegibles.map(arroba).join(', '))
    .replaceAll('{grupo}', meta?.subject || 'el grupo')
    .replaceAll('{total}', String(meta?.participants?.length ?? '?'))
  await sock.sendImage(id, { url: foto }, { caption: texto, mentions: elegibles }).catch(async () => {
    await sock.sendText(id, texto, { mentions: elegibles }).catch(() => {})
  })
}

export default {
  preparar: () => sock.on('group-participants.update', alCambiar),
  limpiar: () => sock.off('group-participants.update', alCambiar)
}
