// Zyrix Bot © Axelix09
import { tarjeta, cursiva, chica } from '../../src/ui.js'
import { sock, cfg } from '../../src/contexto.js'

const limpiar = (valor) => String(valor || '').replace(/[^\d]/g, '')

const normalizar = (d) => {
  if (typeof d === 'string' || typeof d === 'number') {
    const numero = limpiar(d)
    return numero ? { numero, nombre: '' } : null
  }
  if (d && typeof d === 'object' && limpiar(d.numero)) {
    return { numero: limpiar(d.numero), nombre: String(d.nombre || '').trim() }
  }
  return null
}

const nombreDueno = () => cfg.nombreDueno || cfg.nombre

const vcardDe = ({ nombre, numero }) =>
  [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${nombre || nombreDueno()}`,
    `ORG:${cfg.nombre}`,
    `TEL;type=CELL;type=VOICE;waid=${numero}:+${numero}`,
    'END:VCARD'
  ].join('\n')

export default {
  nombres: ['creador', 'owner'],
  reaccion: '👑',
  descripcion: 'contacto del dueño',
  categoria: 'utilidad',
  ejecutar: async (m) => {
    const creadores = (cfg.duenos || []).map(normalizar).filter(Boolean)
    if (!creadores.length) {
      return m.reply(tarjeta('Creador', [chica('Sin contacto configurado. Cargá tu número en `duenos` dentro de src/config.js.')]))
    }
    const texto = tarjeta('Creador', [
      ...creadores.map((c) => `👑 ${c.nombre || nombreDueno()}`),
      cfg.canal && `📢 Canal: ${cfg.canal}`,
      cfg.comunidad && `👥 Comunidad: ${cfg.comunidad}`,
      cursiva('Tocá el contacto de arriba para guardar')
    ])
    try {
      await sock.sendMessage(m.chat, {
        contacts: creadores.map((c) => ({ displayName: c.nombre || nombreDueno(), vcard: vcardDe(c) }))
      }, { quoted: m.event })
    } catch {}
    await m.reply(texto)
  }
}
