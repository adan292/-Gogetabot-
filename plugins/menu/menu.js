import { cfg } from '../../src/contexto.js'
import { normalizar } from '../../src/util.js'
import { categorias, buscarComando } from './_catalogo.js'
import { enviarPrincipal, enviarDirectorio, enviarCategoria, enviarLista, detalleComando } from './_pantallas.js'
import { enviarTexto } from './_envio.js'

export default {
  nombres: ['menu', 'help', 'ayuda'],
  descripcion: 'menú por categorías, con detalle de cada comando',
  uso: 'menu [categoría|comando|completo]',
  categoria: 'utilidad',
  espera: 0,
  ejecutar: async (m) => {
    const p = m.prefix || cfg.prefijos[0]
    const lista = categorias(m)
    const [pedido = '', ...extra] = m.args.map((x) => normalizar(x).trim())
    if (!pedido) return enviarPrincipal(m, lista, p)
    if (['completo', 'full', 'todos', 'directorio'].includes(pedido)) return enviarDirectorio(m, lista, p)
    const cat = lista.find((c) => c.clave === pedido)
    if (cat) {
      if (extra.includes('lista')) return enviarLista(m, cat, p)
      const pagina = extra.find((x) => /^\d+$/.test(x)) || 1
      return enviarCategoria(m, cat, p, Number(pagina))
    }
    if (buscarComando(m, pedido)) return detalleComando(m, pedido)
    return enviarTexto(m, `No encontré «${pedido}» 🤔\nProbá ${p}menu o ${p}buscar ${pedido}`)
  }
}
