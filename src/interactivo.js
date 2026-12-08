// Zyrix Bot © Axelix09
import { content } from '@axel-dev09/zyrix'
import { conLetras } from './ui.js'

const leerJson = (texto) => {
  if (typeof texto !== 'string') return undefined
  try {
    return JSON.parse(texto)
  } catch {
    return undefined
  }
}

export const idSeleccion = (m) => {
  const mensaje = m?.event?.message || m?.message || m
  const id = m?.buttonId || content.extractInteractiveId(mensaje)
  if (typeof id === 'string' && id.trim()) return id.trim()

  const msg = content.unwrapMessage(mensaje)
  const flujo = leerJson(msg?.interactiveResponseMessage?.nativeFlowResponseMessage?.paramsJson)
  const candidato =
    flujo?.id ||
    msg?.templateButtonReplyMessage?.selectedId ||
    msg?.listResponseMessage?.singleSelectReply?.selectedRowId ||
    msg?.buttonsResponseMessage?.selectedButtonId
  return typeof candidato === 'string' && candidato.trim() ? candidato.trim() : undefined
}

export const instalar = (bot) =>
  bot.use((m, next) => {
    const id = idSeleccion(m)
    if (typeof id === 'string' && id) m.text = id
    if (typeof m.reply === 'function' && !m.reply.__zyrixUi) {
      const responder = m.reply.bind(m)
      const reply = (texto, ...args) => responder(conLetras(texto), ...args)
      reply.__zyrixUi = true
      m.reply = reply
    }
    return next()
  })
