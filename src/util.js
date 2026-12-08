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

const cacheFotos = new Map()
const consultasEnCurso = new Map()
const TOPE_CONSULTA = 6000
const SIN_FOTO = new Set([401, 404])
const VIDA_FOTO = 600000
const VIDA_SIN_FOTO = 60000

export const conTope = (promesa, ms = TOPE_CONSULTA) => {
  let temporizador
  const limite = new Promise((resolve) => { temporizador = setTimeout(resolve, ms) })
  return Promise.race([promesa.catch(() => null), limite]).finally(() => clearTimeout(temporizador))
}

const comoJid = (valor) => {
  if (typeof valor !== 'string') return null
  const texto = valor.trim()
  if (texto.includes('@')) return texto
  return /^\d{6,}$/.test(texto) ? `${texto}@s.whatsapp.net` : null
}

const limpiarJid = (jid) => {
  const [cuenta, dominio] = jid.split('@')
  return `${cuenta.split(':')[0]}@${dominio}`
}

export const candidatosFoto = (participante) =>
  participante ? [participante.jid, participante.id, participante.lid, participante.phoneNumber] : []

const nodoFoto = (jid, tipo) => ({
  tag: 'iq',
  attrs: { target: jid, to: 's.whatsapp.net', type: 'get', xmlns: 'w:profile:picture' },
  content: [{ tag: 'picture', attrs: { type: tipo, query: 'url' } }]
})

const urlDeRespuesta = (respuesta) =>
  (Array.isArray(respuesta?.content) ? respuesta.content : []).find((nodo) => nodo?.tag === 'picture')?.attrs?.url

const pedirFoto = async (sock, jid, tipo) => {
  if (typeof sock.query === 'function') {
    const url = urlDeRespuesta(await sock.query(nodoFoto(jid, tipo)))
    if (url) return url
  }
  return sock.profilePictureUrl(jid, tipo)
}

const consultarFoto = async (sock, objetivo, tipo) => {
  let temporizador
  const limite = new Promise((resolve) => {
    temporizador = setTimeout(() => resolve({ fallo: true }), TOPE_CONSULTA)
  })
  const consulta = Promise.resolve()
    .then(() => pedirFoto(sock, objetivo, tipo))
    .then(
      (url) => (url ? { url } : { vacio: true }),
      (error) => (SIN_FOTO.has(Number(error?.code)) ? { vacio: true } : { fallo: true })
    )
  try {
    return await Promise.race([consulta, limite])
  } finally {
    clearTimeout(temporizador)
  }
}

const buscarFoto = async (sock, objetivos) => {
  let definitivo = true
  for (const tipo of ['image', 'preview']) {
    const respuestas = await Promise.all(objetivos.map((objetivo) => consultarFoto(sock, objetivo, tipo)))
    const acierto = respuestas.find((r) => r.url)
    if (acierto) return { url: acierto.url, definitivo: true }
    if (respuestas.some((r) => r.fallo)) definitivo = false
  }
  return { url: null, definitivo }
}

export const fotoPerfil = async (sock, jid, candidatos = []) => {
  let alias = []
  try {
    alias = sock.getJidAliases?.(jid) || []
  } catch {}
  const vistos = new Set()
  const objetivos = [jid, ...candidatos, ...alias]
    .map(comoJid)
    .filter(Boolean)
    .map(limpiarJid)
    .filter((x) => !vistos.has(x) && vistos.add(x))
  if (!objetivos.length) return FOTO_DEFECTO
  const claves = [...new Set(objetivos.map(usuario))]
  const ahora = Date.now()
  const guardada = claves.map((c) => cacheFotos.get(c)).find((e) => e && ahora < e.hasta)
  if (guardada) return guardada.url
  const pendiente = claves.map((c) => consultasEnCurso.get(c)).find(Boolean)
  if (pendiente) return pendiente
  const tarea = buscarFoto(sock, objetivos)
    .then(({ url, definitivo }) => {
      if (url || definitivo) {
        if (cacheFotos.size > 500) cacheFotos.clear()
        const entrada = { url: url || FOTO_DEFECTO, hasta: Date.now() + (url ? VIDA_FOTO : VIDA_SIN_FOTO) }
        for (const clave of claves) cacheFotos.set(clave, entrada)
      }
      return url || FOTO_DEFECTO
    })
    .finally(() => {
      for (const clave of claves) consultasEnCurso.delete(clave)
    })
  for (const clave of claves) consultasEnCurso.set(clave, tarea)
  return tarea
}

export const vaciarFotos = () => cacheFotos.clear()

export const tiempo = (texto) => {
  const f = /^(\d+)(s|m|h|d)$/i.exec(String(texto || '').trim())
  return f ? Number(f[1]) * { s: 1000, m: 60000, h: 3600000, d: 86400000 }[f[2].toLowerCase()] : 0
}

let gruposUltimos = { cuando: 0, lista: [] }

// El socket guarda la metadata de los grupos que ya consultó (la usa al mandar mensajes a un
// grupo). Sirve de respaldo cuando la consulta en vivo falla o tarda, así la lista nunca queda vacía.
const gruposEnCache = (sock) => {
  const lista = []
  try {
    for (const entrada of sock?.groupCache?.map?.values?.() || []) {
      const meta = entrada?.value ?? entrada
      if (meta?.id) lista.push(meta)
    }
  } catch {}
  return lista
}

const sinRepetidos = (listas) => {
  const porId = new Map()
  for (const lista of listas) for (const grupo of lista || []) if (grupo?.id) porId.set(grupo.id, grupo)
  return [...porId.values()].sort((a, b) => String(a.subject || a.id).localeCompare(String(b.subject || b.id)))
}

export const listaGrupos = async (sock, espera = 15000) => {
  const consulta = (async () => {
    const todos = await sock.groups.all()
    return sinRepetidos([Array.isArray(todos) ? todos : Object.values(todos)])
  })()
  let despertar
  const reloj = setTimeout(() => despertar(new Error('la lista de grupos tardó demasiado')), espera)
  try {
    const lista = await Promise.race([
      consulta,
      new Promise((_, listo) => { despertar = listo })
    ])
    clearTimeout(reloj)
    gruposUltimos = { cuando: Date.now(), lista }
    return lista
  } catch (error) {
    clearTimeout(reloj)
    consulta.catch(() => {})
    const respaldo = sinRepetidos([gruposEnCache(sock), gruposUltimos.lista])
    if (respaldo.length) return respaldo
    throw error
  }
}

export const hoyLocal = (zona) => {
  try {
    return new Date().toLocaleDateString('en-CA', { timeZone: zona })
  } catch {
    return new Date().toISOString().slice(0, 10)
  }
}