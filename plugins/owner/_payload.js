// Zyrix Bot © Axelix09
import { sock } from '../../src/contexto.js'
import { mono } from '../../src/ui.js'

// Más que esto en el chat queda ilegible: el payload se manda como .json.
export const LIMITE_EN_CHAT = 3000

const CITA = ['stanzaId', 'participant', 'participantAlt', 'remoteJid', 'remoteJidAlt', 'quotedMessage']

const BANDERAS = ['-snip', '-message', '-relay', '-notifier', '-id']

export const analizar = (m) => {
  const args = [...(m.args || [])]
  const con = (bandera) => args.includes(bandera)
  let id = null
  const posicion = args.indexOf('-id')
  if (posicion !== -1) {
    id = args[posicion + 1]
    if (!id) throw new Error('Después de -id va el id del mensaje.')
  }
  const destino = /^to\[(.+)\]$/.exec(args.find((a) => a.startsWith('to[')) || '')
  return {
    id,
    to: destino ? destino[1].trim() : null,
    snip: con('-snip'),
    soloMensaje: con('-message'),
    relay: con('-relay'),
    notifier: con('-notifier'),
    sobran: args.filter((a) => !BANDERAS.includes(a) && !/^to\[.+\]$/.test(a) && a !== id)
  }
}

// El mensaje al que se refiere el comando: el citado, el que pide -id, o el propio comando.
export const origen = (m, o = {}) => {
  if (o.id) {
    const guardado = sock.store?.loadMessage?.(m.chat, o.id)
    if (!guardado) throw new Error(`No tengo guardado el mensaje ${o.id} en este chat. Los mensajes se guardan solo por un rato, así que probá con uno reciente.`)
    return { key: guardado.key, message: guardado.message }
  }
  if (m.quoted) return { key: m.quoted.key, message: m.quoted.message }
  return { key: m.key, message: m.message }
}

// Saca la cita y el messageSecret para que el payload se pueda reusar sin arrastrar el mensaje citado.
export const limpiar = ({ key, message }) => {
  const copia = structuredClone(message || {})
  delete copia.messageSecret
  for (const valor of Object.values(copia)) {
    if (!valor || typeof valor !== 'object' || !valor.contextInfo) continue
    const contexto = valor.contextInfo
    for (const clave of CITA) delete contexto[clave]
    delete contexto.messageSecret
    if (!Object.keys(contexto).length) delete valor.contextInfo
  }
  return { key, message: copia }
}

// Los nodos "adicionales" que la librería sí deja ver: el secreto del mensaje y los contextos.
export const nodosDe = ({ message } = {}) => {
  const nodos = {}
  if (message?.messageSecret) {
    const secreto = message.messageSecret
    nodos.messageSecret = secreto?.length
      ? { bytes: secreto.length, base64: Buffer.from(secreto).toString('base64') }
      : secreto
  }
  if (message?.messageContextInfo) nodos.messageContextInfo = message.messageContextInfo
  for (const [tipo, contenido] of Object.entries(message || {})) {
    if (!contenido || typeof contenido !== 'object' || !contenido.contextInfo) continue
    nodos[`${tipo}.contextInfo`] = contenido.contextInfo
  }
  return nodos
}

export const aTexto = (valor) =>
  JSON.stringify(valor, (_clave, v) => {
    if (v instanceof Uint8Array) return `<${v.length} bytes>`
    if (v && typeof v === 'object' && v.type === 'Buffer' && Array.isArray(v.data)) return `<${v.data.length} bytes>`
    return v
  }, 2)

export const enviarCodigo = async (m, texto, nombre, { forzarArchivo = false } = {}) => {
  if (!forzarArchivo && [...texto].length <= LIMITE_EN_CHAT) return m.reply(mono(texto))
  return sock.sendDocument(m.chat, Buffer.from(texto, 'utf8'), {
    fileName: `${nombre}.json`,
    mimetype: 'application/json',
    quoted: m.event
  })
}

export const fallo = (m, error) =>
  m.reply(`❌ ${error?.message || error}`)
