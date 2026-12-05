// Zyrix Bot © Axelix09
import { PLATAFORMAS, ficha } from './_ficha.js'
import { tarea, entradaTexto } from './_descarga.js'
import { enviarVideo, enviarImagen, enviarAlbum } from './_medios.js'
import { sock, cfg } from '../../src/contexto.js'
import { saldo, dinero } from '../../src/economia.js'
import { identidad, mezclar } from '../../src/util.js'

const P = PLATAFORMAS.pinterest

const ENCABEZADOS = { Referer: 'https://www.pinterest.com/' }

const MAX_BUSQUEDA = 4

export default {
  nombres: ['pinterest', 'pin'],
  categoria: 'descargas',
  descripcion: 'bajá un pin o buscá imágenes en Pinterest',
  uso: 'pinterest <enlace|búsqueda>',
  espera: 10,
  ejecutar: (m) => tarea(m, {
    plataforma: P,
    entrada: entradaTexto(P, '{p}pinterest gatos  ·  {p}pinterest https://pin.it/…'),
    scraper: 'pinterest',
    requiereSaldo: () => false,
    obtener: ({ pinimg }, consulta) => pinimg(consulta, 20),
    enviar: async (m, r, { entrada }) => {
      if (Array.isArray(r)) {
        const elegidas = mezclar([...r]).slice(0, MAX_BUSQUEDA)
        await enviarAlbum(m, elegidas.map((x) => x.image), ficha({ plataforma: P, tipo: `${elegidas.length} imágenes`, titulo: entrada }), ENCABEZADOS)
        return { cobro: false }
      }
      const texto = ficha({ plataforma: P, tipo: r.type === 'video' ? 'video' : 'imagen', titulo: r.title || r.description, detalles: [`🔗 ${r.url}`] })
      if (r.type === 'video') {
        const precio = Math.max(0, Math.floor(cfg.descargas?.costo ?? 20))
        const tengo = saldo(identidad(sock, m.sender))
        if (precio > 0 && tengo < precio) throw new Error(`Necesitás ${dinero(precio)} para descargar videos (tenés ${dinero(tengo)}).`)
        return enviarVideo(m, r.video, texto, ENCABEZADOS)
      }
      await enviarImagen(m, r.image, texto, ENCABEZADOS).catch(() => sock.sendText(m.chat, texto, { quoted: m.event }))
      return { cobro: false }
    }
  })
}