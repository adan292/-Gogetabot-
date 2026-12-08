// Zyrix Bot © Axelix09
import { ajustes } from './subbot-datos.js'
import { numerosActivos, principalConectado, numeroPrincipal, digitos } from './subbot-registry.js'

const TTL = 10000
const cachePorSock = new WeakMap()
let version = 0

const numerosDeParticipantes = (metadata) =>
  new Set(
    (metadata?.participants || [])
      .flatMap((p) => [p?.id, p?.jid, p?.phoneNumber, p?.lid])
      .filter(Boolean)
      .map(digitos)
      .filter(Boolean)
  )

const estadoDe = async (sock, chat) => {
  let grupos = cachePorSock.get(sock)
  if (!grupos) {
    grupos = new Map()
    cachePorSock.set(sock, grupos)
  }
  const cacheado = grupos.get(chat)
  if (cacheado && cacheado.vence > Date.now() && cacheado.version === version) return cacheado
  let numeros = new Set()
  try {
    numeros = numerosDeParticipantes(await sock.groupMetadata(chat))
  } catch {}
  const estado = { numeros, version, vence: Date.now() + TTL }
  grupos.set(chat, estado)
  return estado
}

export const invalidarPolitica = () => { version++ }

export const debeIgnorar = async (sock, chat) => {
  if (!chat?.endsWith('@g.us')) return false
  if (!sock.zyrixPrincipal && ajustes.excluidos?.[digitos(sock.subbotNumero)]?.includes(chat)) return true
  if (!numerosActivos().length && !Object.keys(ajustes.primarios || {}).length) return false
  const estado = await estadoDe(sock, chat)
  const principal = numeroPrincipal()
  const actual = sock.zyrixPrincipal ? principal : digitos(sock.subbotNumero)
  const primario = digitos(ajustes.primarios?.[chat]) || null
  const enGrupo = numerosActivos().filter((n) => estado.numeros.has(n)).sort()
  const respaldo = enGrupo[0] || null
  const principalOnline = Boolean(principal) && principalConectado()

  if (primario) {
    const primarioActivo = primario === principal ? principalOnline : numerosActivos().includes(primario)
    if (primarioActivo) return actual !== primario
  }
  if (!sock.zyrixPrincipal) {
    if (principalOnline && estado.numeros.has(principal)) return true
    return respaldo ? actual !== respaldo : false
  }
  return false
}
