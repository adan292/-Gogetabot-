// Zyrix Bot © Axelix09
export const azar = (lista) => lista[Math.floor(Math.random() * lista.length)]

export const mezclar = (lista) => {
  const a = [...lista]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export const entero = (min, max) => min + Math.floor(Math.random() * (max - min + 1))

export const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

export const pedirJson = async (url, ms = 8000) => {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), ms)
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': 'zyrix-bot' } })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return await r.json()
  } finally {
    clearTimeout(t)
  }
}

export const objetivo = (m) => {
  if (m.mentions?.length) return m.mentions[0]
  if (m.quoted?.sender) return m.quoted.sender
  const n = (m.args?.[0] || '').replace(/\D/g, '')
  return n.length >= 8 ? `${n}@s.whatsapp.net` : null
}

export const usuario = (jid) => String(jid || '').split('@')[0].split(':')[0]

export const identidad = (sock, jid) => {
  try {
    const alias = sock.getJidAliases(jid)
    return usuario(alias.find((a) => a.endsWith('@s.whatsapp.net')) || alias[0])
  } catch {
    return usuario(jid)
  }
}

export const mismo = (sock, a, b) => Boolean(a && b) && identidad(sock, a) === identidad(sock, b)

export const miembro = async (m, jid) => {
  if (!m.isGroup || !jid) return null
  const p = await m.sock.groups.participant(m.chat, jid).catch(() => null)
  return p ? { jid: p.id, clave: usuario(p.id), participante: p } : null
}

export const cantidad = (texto, tope) => {
  const t = String(texto || '').trim().toLowerCase()
  const limite = Math.max(0, Math.floor(tope || 0))
  if (t === 'todo' || t === 'all') return limite
  if (t === 'mitad') return Math.floor(limite / 2)
  const sinGuiones = t.replace(/_/g, '')
  const limpio = /^\d{1,3}([.,]\d{3})+$/.test(sinGuiones)
    ? sinGuiones.replace(/[.,]/g, '')
    : sinGuiones.replace(',', '.')
  const n = Math.floor(Number(limpio))
  return Number.isFinite(n) && n > 0 ? n : 0
}

export const normalizar = (t) =>
  String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export const esBot = (sock, jid) => {
  const yo = sock.auth?.state?.creds?.me
  return [yo?.id, yo?.lid].filter(Boolean).some((x) => usuario(x) === usuario(jid))
}

export const humanos = (sock, meta) => meta.participants.filter((p) => !esBot(sock, p.id))

export const FOTO_DEFECTO = 'https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png'

export const fotoPerfil = async (sock, jid, candidatos = []) => {
  const objetivos = [...new Set([jid, ...candidatos].filter(Boolean))]
  for (const objetivo of objetivos) {
    for (const tipo of ['image', 'preview']) {
      const url = await sock.profilePictureUrl(objetivo, tipo).catch(() => null)
      if (url) return url
    }
  }
  return FOTO_DEFECTO
}

export const tiempo = (texto) => {
  const f = /^(\d+)(s|m|h|d)$/i.exec(String(texto || '').trim())
  return f ? Number(f[1]) * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[f[2].toLowerCase()] : 0
}

export const listaGrupos = async (sock) => {
  const todos = await sock.groups.all()
  return (Array.isArray(todos) ? todos : Object.values(todos)).sort((a, b) => String(a.subject || a.id).localeCompare(String(b.subject || b.id)))
}

export const hoyLocal = (zona) => {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: zona })
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}