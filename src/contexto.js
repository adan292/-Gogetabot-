// Zyrix Bot © Axelix09
export let bot
export let sock
export let cfg
export let g

import { conLetras } from './ui.js'

const estilizarOpciones = (opciones = {}) => ({
  ...opciones,
  ...(typeof opciones.text === 'string' ? { text: conLetras(opciones.text) } : {}),
  ...(typeof opciones.caption === 'string' ? { caption: conLetras(opciones.caption) } : {}),
  ...(typeof opciones.footer === 'string' ? { footer: conLetras(opciones.footer) } : {})
})

export const enlazar = (instancia) => {
  bot = instancia
  sock = instancia.sock
  cfg = instancia.config
  g = instancia.sock.groups
  for (const nombre of ['sendText', 'sendImage', 'sendVideo', 'sendAudio', 'sendDocument', 'sendSticker', 'sendInteractive']) {
    const original = sock[nombre]
    if (typeof original !== 'function' || original.__zyrixUi) continue
    const envuelto = function (chat, contenido, opciones, ...resto) {
      if (nombre === 'sendText' && typeof contenido === 'string') contenido = conLetras(contenido)
      if (nombre === 'sendInteractive' && contenido && typeof contenido === 'object') contenido = estilizarOpciones(contenido)
      if (nombre === 'sendInteractive') return original.call(this, chat, contenido, ...resto)
      return original.call(this, chat, contenido, estilizarOpciones(opciones), ...resto)
    }
    envuelto.__zyrixUi = true
    sock[nombre] = envuelto
  }
}
