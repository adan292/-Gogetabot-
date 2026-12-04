import { bot, cfg } from '../../src/contexto.js'
import { duracion, chica } from '../../src/ui.js'
import { totalComandos, buscarComando, paginar } from './_catalogo.js'
import { principal, directorio, paginaCategoria, detalle, todoEnTexto } from './_texto.js'
import { botonLista, seccionesCategorias, seccionesComandos, botonesCategoria, botonesDirectorio } from './_botones.js'
import { IMAGENES, imagenCategoria, enviarTexto, enviarInteractivo, conRespaldo } from './_envio.js'

const urlCanal = () => {
  try {
    const url = new URL(cfg.canal)
    return url.protocol === 'https:' ? url.href : null
  } catch {
    return null
  }
}

const datos = (m, categorias, p) => ({
  usuario: m.pushName || chica('usuario'),
  nombre: cfg.nombre,
  comandos: totalComandos(m),
  categorias: categorias.length,
  prefijos: cfg.prefijos,
  activo: duracion(Date.now() - bot.startedAt),
  dueno: cfg.duenos[0] ? `wa.me/${cfg.duenos[0]}` : '',
  p
})

export const enviarPrincipal = (m, categorias, p) =>
  conRespaldo('la lista', () => enviarInteractivo(m, {
    imagen: IMAGENES.principal,
    texto: principal(datos(m, categorias, p)),
    botones: [botonLista(`📂 ${chica('categorías')}`, seccionesCategorias(categorias, p))]
  }), () => enviarTexto(m, directorio({ ...datos(m, categorias, p), categorias })))

export const enviarDirectorio = (m, categorias, p) =>
  conRespaldo('el directorio', () => enviarInteractivo(m, {
    imagen: IMAGENES.directorio,
    texto: directorio({ ...datos(m, categorias, p), categorias }),
    botones: botonesDirectorio({ p, canal: urlCanal() })
  }), () => enviarTexto(m, directorio({ ...datos(m, categorias, p), categorias })))

export const enviarCategoria = (m, cat, p, pagina = 1) => {
  const paginaInfo = cat.indice ? { actual: 1, paginas: 1 } : paginar(cat.comandos, pagina)
  const texto = paginaCategoria({ cat, pagina: paginaInfo.actual, p })
  return conRespaldo('la categoría', () => enviarInteractivo(m, {
    imagen: imagenCategoria(cat.clave),
    texto,
    botones: botonesCategoria({ cat, actual: paginaInfo.actual, paginas: paginaInfo.paginas, p })
  }), () => enviarTexto(m, texto))
}

export const enviarLista = (m, cat, p) => {
  const texto = `${cat.emoji} ${cat.titulo}\n${chica('tocá un comando para ver cómo se usa.')}`
  return conRespaldo('la lista de comandos', () => enviarInteractivo(m, {
    imagen: imagenCategoria(cat.clave),
    texto,
    botones: [botonLista(`📋 ${chica('comandos')}`, seccionesComandos(cat, cat.comandos, p))]
  }), () => enviarTexto(m, paginaCategoria({ cat, p })))
}

export const enviarTodo = (m, categorias, p) => enviarTexto(m, todoEnTexto({ ...datos(m, categorias, p), categorias }))

export const detalleComando = (m, pedido) => {
  const p = m.prefix || cfg.prefijos[0]
  if (!pedido) return m.reply(`${chica('uso:')} ${p}comando kick`)
  const entrada = buscarComando(m, pedido)
  if (!entrada) return m.reply(`${chica('no existe ese comando')} 🤔`)
  return m.reply(detalle({ entrada, p, espera: entrada.cooldown ?? cfg.cooldown }))
}
