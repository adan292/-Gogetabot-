// Zyrix Bot © Axelix09
import { listaGrupos } from '../../src/util.js'
import { tarjeta, recortar } from '../../src/ui.js'
import { sock } from '../../src/contexto.js'
import { OWNER } from './_control.js'

const POR_PAGINA = 20

export default {
  nombres: ['grupos'],
  reaccion: '👥',
  ...OWNER,
  descripcion: 'lista numerada de los grupos del bot',
  uso: 'grupos [página]',
  ejecutar: async (m) => {
    let lista
    try {
      lista = await listaGrupos(sock)
    } catch (e) {
      return m.reply(`⚠️ No pude listar los grupos: ${recortar(e?.message || e, 160)}`)
    }
    if (!Array.isArray(lista)) lista = []
    const paginas = Math.max(Math.ceil(lista.length / POR_PAGINA), 1)
    const pagina = Math.min(Math.max(parseInt(m.args[0]) || 1, 1), paginas)
    const desde = (pagina - 1) * POR_PAGINA
    const filas = lista.slice(desde, desde + POR_PAGINA).map((x, i) => `${desde + i + 1}. ${recortar(x.subject || x.id, 30)} (${x.participants?.length ?? '?'})`)
    await m.reply(tarjeta(`Estoy en ${lista.length} grupos · pág. ${pagina}/${paginas}`, filas.length ? filas : ['Ninguno todavía']))
  }
}
