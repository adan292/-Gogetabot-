// Zyrix Bot © Axelix09
import { cfg, sock } from '../../src/contexto.js'
import { error } from '../../src/consola.js'
import { saldo, cobrar, dinero } from '../../src/economia.js'
import { identidad } from '../../src/util.js'
import { falla, uso, usoTexto, enlaceInvalido } from './_ficha.js'

export const fuentes = { cargar: (nombre) => import(`../../src/scrapers/${nombre}.js`) }

let activas = 0

const cola = []

const entrar = () => {
  if (activas < (cfg.descargas?.simultaneas ?? 3)) {
    activas++
    return Promise.resolve()
  }
  return new Promise((resolver) => cola.push(resolver))
}

const salir = () => {
  const siguiente = cola.shift()
  if (siguiente) siguiente()
  else activas--
}

export const extraerUrl = (m) => {
  const texto = `${m.argText || ''} ${m.getQuoted?.()?.text || ''}`
  return /https?:\/\/[^\s<>"'()]+/i.exec(texto)?.[0] || null
}

export const entradaUrl = (plataforma, patron, ejemplo) => (m) => {
  const url = extraerUrl(m)
  if (!url) return { error: uso(plataforma, ejemplo.replace('{p}', m.prefix)) }
  if (!patron.test(url)) return { error: enlaceInvalido(plataforma) }
  return url
}

export const entradaTexto = (plataforma, ejemplo) => (m) => {
  const texto = (m.argText || m.getQuoted?.()?.text || '').trim()
  return texto || { error: usoTexto(plataforma, ejemplo.replace('{p}', m.prefix)) }
}

export const razonDe = (error) => {
  const texto = String(error?.message || error || '')
  if (error?.code === 'ERR_MODULE_NOT_FOUND' || /Cannot find (module|package)/i.test(texto)) return 'Falta instalar las dependencias del bot. Ejecutá npm install y reiniciá.'
  if (/timeout|timed out|ECONNABORTED|tard[óo]|AbortError|aborted/i.test(texto)) return 'La fuente tardó demasiado en responder.'
  if (/ENOTFOUND|ECONNREFUSED|EAI_AGAIN|ENETUNREACH|fetch failed|socket hang up/i.test(texto)) return 'No hay conexión con el servicio de descarga.'
  if (/429|l[ií]mite de solicitudes|too many/i.test(texto)) return 'Hay demasiadas solicitudes en este momento.'
  if (/privad|no disponible|not available|private/i.test(texto)) return 'El contenido es privado o ya no está disponible.'
  return texto.length > 0 && texto.length <= 160 ? texto : 'La fuente no respondió como se esperaba.'
}

export const tarea = async (m, { plataforma, entrada, scraper, obtener, enviar, costo = cfg.descargas?.costo ?? 20, requiereSaldo }) => {
  const dato = entrada(m)
  if (typeof dato !== 'string') return m.reply(dato.error)

  const id = identidad(sock, m.sender)
  const precio = Math.max(0, Math.floor(costo))
  const cobraAhora = precio > 0 && (typeof requiereSaldo === 'function' ? requiereSaldo(dato) : true)
  if (cobraAhora && saldo(id) < precio) {
    return m.reply(`No te alcanza para esta descarga.
> Necesitás ▸ ${dinero(precio)}
> Tenés ▸ ${dinero(saldo(id))}`)
  }

  await m.react('⏳').catch(() => {})
  await entrar()
  try {
    const modulo = await fuentes.cargar(scraper)
    const resultado = await obtener(modulo, dato)
    const resp = await enviar(m, resultado, { entrada: dato, modulo })
    if (resp?.status === 'unconfirmed') {
      await m.react('⚠️').catch(() => {})
      await m.reply('⚠️ WhatsApp no confirmó la entrega del archivo, así que no te cobré nada. Probá de nuevo en unos minutos.').catch(() => {})
      return
    }
    await m.react('✅').catch(() => {})
    if (precio > 0 && resp?.cobro !== false && cobrar(id, precio)) {
      await m.reply(`✅ *DESCARGA LISTA*
> Cobrado ▸ ▼ ${dinero(precio)}
> Saldo disponible ▸ ${dinero(saldo(id))}`).catch(() => {})
    }
  } catch (problema) {
    error(`[descargas/${scraper}] ${problema?.message || problema}`)
    await m.react('❌').catch(() => {})
    await m.reply(falla(plataforma, razonDe(problema)))
  } finally {
    salir()
  }
}

export const pideAudio = (m) => m.args.some((a) => /^(audio|mp3|musica|música)$/i.test(a))
