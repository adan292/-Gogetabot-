// Zyrix Bot © Axelix09
import { negrita, recortar, chica, fuenteTitulo } from '../../src/ui.js'
import { sock, cfg } from '../../src/contexto.js'
import { CAT, noop } from './_extras.js'

const MAX_ADJUNTO = 16 * 1024 * 1024

const tipoDeEnvio = (tipo) => {
  if (tipo === 'image' || tipo === 'sticker') return 'imagen'
  if (tipo === 'video' || tipo === 'gif') return 'video'
  return null
}

const adjuntoDe = async (m) => {
  let fuente = null
  if (m.hasMedia) fuente = m
  else {
    const q = m.getQuoted()
    if (q?.hasMedia) fuente = q
  }
  if (!fuente) return null
  const clase = tipoDeEnvio(fuente.media.type)
  if (!clase) return null
  const buffer = Buffer.from(await fuente.download())
  if (!buffer.length || buffer.length > MAX_ADJUNTO) return null
  return { clase, buffer, tipo: fuente.media.type }
}

export default {
  nombres: ['reportar', 'sugerir', 'informar'],
  reaccion: '📨',
  ...CAT,
  descripcion: 'manda un reporte de error o una sugerencia al dueño, con captura si querés',
  uso: 'reportar texto · o respondé a una imagen con el comando',
  espera: 60,
  ejecutar: async (m) => {
    if (!(cfg.duenos || []).length) return m.reply('⚠️ El dueño todavía no cargó su contacto en la configuración.')
    const texto = m.argText.trim()
    if (texto.length < 5 && !m.hasMedia && !m.quoted) {
      return m.reply(`Uso: *${m.prefix}${m.command} contame el problema o la idea*\nTambién podés mandar una captura con el texto como caption, o responder a una con el comando.`)
    }
    let medio = null
    try {
      medio = await adjuntoDe(m)
    } catch {}
    const esSugerencia = m.command === 'sugerir'
    const titulo = esSugerencia ? 'Sugerencia de usuario' : 'Reporte de usuario'
    const icono = esSugerencia ? '💡' : '🐞'
    let grupo = null
    if (m.isGroup) grupo = (await m.group().catch(() => null))?.subject || null
    const lineas = [
      `${icono} ${negrita(fuenteTitulo(titulo))}`,
      `${chica('De:')} wa.me/${m.number}`,
      grupo ? `${chica('Grupo:')} ${grupo}` : null,
      texto ? `\n${recortar(texto, 800)}` : (medio ? chica('(sin texto)') : null),
      !medio && (m.hasMedia || m.quoted) ? chica('(no pude adjuntar lo que enviaste)') : null
    ].filter(Boolean)
    const caption = lineas.join('\n')
    const enviarA = (n) => {
      const destino = `${n}@s.whatsapp.net`
      if (!medio) return sock.sendText(destino, caption)
      if (medio.clase === 'imagen') return sock.sendImage(destino, medio.buffer, { caption })
      return sock.sendVideo(destino, medio.buffer, { caption })
    }
    await Promise.all((cfg.duenos || []).map((n) => enviarA(n).catch(noop)))
    return m.reply(medio
      ? `✅ ${chica(`Le mandé tu ${esSugerencia ? 'sugerencia' : 'reporte'} al dueño, con el ${medio.tipo === 'sticker' ? 'sticker' : medio.tipo} incluido. ¡Gracias!`)}`
      : `✅ ${chica(`Le mandé tu ${esSugerencia ? 'sugerencia' : 'reporte'} al dueño. ¡Gracias!`)}`)
  }
}
