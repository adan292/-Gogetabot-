// Zyrix Bot © Axelix09
import { pedirJson } from '../../src/util.js'
import { ficha, usoTexto } from '../descargas/_ficha.js'
import { enviarImagen } from '../descargas/_medios.js'

const BASE = process.env.LUX_API_URL || 'https://luxinfinity.vercel.app'

export const linea = (icono, etiqueta, valor) => {
  if (valor === undefined || valor === null || valor === '') return null
  const texto = String(valor).replace(/\s+/g, ' ').trim().slice(0, 160)
  return texto ? `${icono} ${etiqueta} ▸ ${texto}` : null
}

export const crearStalk = ({ nombres, plataforma, tipo, titulo, endpoint, param = 'username', dato, ejemplo, filas, imagen = (d) => d.avatar || d.headshot || null }) => ({
  nombres,
  categoria: 'utilidad',
  descripcion: `${tipo} en ${plataforma.nombre}`,
  uso: `${nombres[0]} <${dato}>`,
  espera: 15,
  ejecutar: async (m) => {
    const p = m.prefix || '.'
    const valor = String(m.argText || '').trim().replace(/^@/, '')
    if (!valor) return m.reply(usoTexto(plataforma, `${p}${nombres[0]} ${ejemplo}`))
    try {
      const r = await pedirJson(`${BASE}/api/tools/stalk/${endpoint}?${param}=${encodeURIComponent(valor)}`, 25000)
      if (!r || r.status === false) throw new Error(r?.message || 'el servicio no devolvió datos')
      const d = r.data
      const texto = ficha({
        plataforma,
        tipo: typeof tipo === 'function' ? tipo(d) : tipo,
        titulo: titulo(d),
        detalles: filas(d)
      })
      const foto = imagen(d)
      if (foto) return enviarImagen(m, foto, texto).catch(() => m.reply(texto))
      return m.reply(texto)
    } catch (e) {
      return m.reply(ficha({
        plataforma,
        tipo: 'no pude traer los datos',
        detalles: [e?.message || 'el servicio no respondió', 'Probá de nuevo en unos segundos.']
      }))
    }
  }
})
