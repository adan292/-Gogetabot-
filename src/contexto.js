// Zyrix Bot © Axelix09
import { AsyncLocalStorage } from 'node:async_hooks'
import { conLetras } from './ui.js'

export let cfg

const almacen = new AsyncLocalStorage()
let botPrincipal
let sockPrincipal

const destinoDe = (clave) => {
  const store = almacen.getStore()
  if (store) return clave === 'bot' ? store.bot : clave === 'sock' ? store.sock : store.g
  if (clave === 'bot') return botPrincipal
  if (clave === 'sock') return sockPrincipal
  return sockPrincipal?.groups
}

const resolver = (destino, prop) => {
  if (destino == null || prop === 'then') return undefined
  const valor = Reflect.get(destino, prop, destino)
  return typeof valor === 'function' ? valor.bind(destino) : valor
}

const dinamico = (clave) => new Proxy({}, {
  get: (_t, prop) => resolver(destinoDe(clave), prop),
  has: (_t, prop) => {
    const destino = destinoDe(clave)
    return destino != null && prop in destino
  }
})

export const bot = dinamico('bot')
export const sock = dinamico('sock')
export const g = dinamico('g')

export const sockActivo = () => destinoDe('sock')

export const esPrincipal = () => Boolean(sockPrincipal) && destinoDe('sock') === sockPrincipal

export const conContexto = (instancia, socket, tarea) =>
  almacen.run({ bot: instancia, sock: socket, g: socket.groups }, tarea)

const estilizarOpciones = (opciones = {}) => ({
  ...opciones,
  ...(typeof opciones.text === 'string' ? { text: conLetras(opciones.text) } : {}),
  ...(typeof opciones.caption === 'string' ? { caption: conLetras(opciones.caption) } : {}),
  ...(typeof opciones.footer === 'string' ? { footer: conLetras(opciones.footer) } : {})
})

export const envolverUi = (socket) => {
  for (const nombre of ['sendText', 'sendImage', 'sendVideo', 'sendAudio', 'sendDocument', 'sendSticker', 'sendInteractive']) {
    const original = socket[nombre]
    if (typeof original !== 'function' || original.__zyrixUi) continue
    const envuelto = function (chat, contenido, opciones, ...resto) {
      if (nombre === 'sendText' && typeof contenido === 'string') contenido = conLetras(contenido)
      if (nombre === 'sendInteractive' && contenido && typeof contenido === 'object') contenido = estilizarOpciones(contenido)
      if (nombre === 'sendInteractive') return original.call(this, chat, contenido, ...resto)
      return original.call(this, chat, contenido, estilizarOpciones(opciones), ...resto)
    }
    envuelto.__zyrixUi = true
    socket[nombre] = envuelto
  }
}

export const enlazar = (instancia) => {
  botPrincipal = instancia
  sockPrincipal = instancia.sock
  cfg = instancia.config
  sockPrincipal.zyrixPrincipal = true
  envolverUi(sockPrincipal)
}
