// Zyrix Bot © Axelix09
import { cfg } from '../../src/contexto.js'
import { negrita, cursiva, chica, fuenteTitulo } from '../../src/ui.js'
import { plural, infoCat } from './_catalogo.js'

const codigo = (texto) => `\`${texto}\``

export const corto = (texto, largo) => {
  if (texto.length <= largo) return texto
  const corte = texto.lastIndexOf(' ', largo - 1)
  return `${texto.slice(0, corte > largo * 0.6 ? corte : largo - 1).replace(/[\s.,;:(]+$/, '')}…`
}

export const lineaComando = (c, p, largo = 52) => `▸ ${negrita(`${p}${c.names[0]}`)}${c.description && largo > 0 ? ` — ${chica(corto(c.description, largo))}` : ''}`

export const lineaSub = (c, p, largo = 52) => `┊ ◈ ${p}${c.names[0]}${c.description && largo > 0 ? ` — ${chica(corto(c.description, largo))}` : ''}`

export const porInicial = (comandos, p) => {
  const grupos = new Map()
  for (const c of comandos) {
    const letra = c.names[0][0].toUpperCase()
    grupos.set(letra, [...(grupos.get(letra) || []), `${p}${c.names[0]}`])
  }
  return [...grupos].map(([letra, nombres]) => `┊ ◈ ${letra} — ${nombres.join('  ·  ')}`).join('\n')
}

export const cabeza = (cat) =>
  [
    `『 ${cat.emoji} ${cat.titulo} 』`,
    `影 ${cat.resumen.replace(/\s[yʏ]\s/, ' 々 ')}`,
    `⌗ ${chica(plural(cat.comandos.length, 'comando'))}`
  ].join('\n')

export const pie = () => `  影 ${fuenteTitulo((cfg?.nombre || 'Zyrix Bot').toUpperCase())} 影`

export const principal = ({ usuario, nombre, comandos, prefijos, activo, dueno, claves, p }) =>
  [
    '╭✧━━━━━━━━━━✧╮',
    `｢ ❄ ${negrita(fuenteTitulo(nombre))} ❄ ｣`,
    '╰✧━━━━━━━━━━✧╯',
    `> 👋 ${negrita(`Hola, ${usuario}`)}`,
    '',
    `⋆｡ﾟ ── ${fuenteTitulo('Estadísticas')} ── ﾟ｡`,
    ...(dueno ? [`» 👑 ${negrita(chica('creador'))}: ${dueno}`] : []),
    `» ⚙️ ${negrita(chica('prefijo'))}: [ ${prefijos[0]} ]`,
    `» ⏱️ ${negrita(chica('activo'))}: ${activo}`,
    `» 📦 ${negrita(chica('comandos'))}: ${comandos}`,
    '',
    ...(claves?.length
      ? [`» 📂 ${negrita(chica('categorías'))}`, claves.join(' · '), cursiva(`${chica('abrí una con')} ${p || prefijos[0]}menu <categoría>`)]
      : [`✧ ${cursiva('elegí una categoría tocando el botón 👇')} ✧`])
  ].join('\n')
export const directorio = ({ comandos, categorias, p }) =>
  [
    `｢ 📚 ${negrita(chica('directorio'))} ｣  ·  ${chica(plural(comandos, 'comando'))}`,
    categorias.map((c) => `${c.emoji} ${negrita(c.titulo)} · ${c.comandos.length}\n${cursiva(c.resumen)}  ›  ${p}menu ${c.clave}`).join('\n'),
    `─ ✧ ─\n${cursiva(`${chica('buscá con')} ${p}buscar <palabra>  ·  ${chica('detalle:')} ${p}menu <comando>`)}`
  ].join('\n\n')

export const listaCategoria = ({ cat, p, largo = 52 }) => {
  const lista = cat.indice
    ? porInicial(cat.comandos, p)
    : cat.comandos.map((c) => lineaSub(c, p, largo)).join('\n')
  return [lista, `⌁ ${cat.ayuda && cat.indice ? cat.ayuda(p) : `${p}menu <comando> — ${chica('más detalles')}`}`].join('\n\n')
}

export const paginaCategoria = ({ cat, p, largo = 52 }) =>
  [cabeza(cat), listaCategoria({ cat, p, largo }), pie()].join('\n\n')

export const detalle = ({ entrada, p, espera }) => {
  const categoria = infoCat(entrada.category || 'otros')
  const reglas = [
    entrada.group && 'solo grupos',
    entrada.private && 'solo privado',
    entrada.admin && 'solo admins',
    entrada.botAdmin && 'el bot debe ser admin',
    entrada.owner && 'solo dueño'
  ].filter(Boolean)
  return [
    '┈┈┈ ✦ ┈┈┈',
    `${negrita(`${p}${entrada.names[0]}`)}  ·  ${categoria.emoji} ${categoria.titulo}`,
    cursiva(chica(entrada.description || 'sin descripción')),
    [
      entrada.usage ? `${negrita(chica('uso'))}  ${p}${entrada.usage}` : null,
      entrada.names.length > 1 ? `${negrita(chica('alias'))}  ${entrada.names.slice(1).map((a) => p + a).join('  ')}` : null,
      reglas.length ? `${negrita(chica('requiere'))}  ${chica(reglas.join(' · '))}` : null,
      espera > 0 ? `${negrita(chica('espera'))}  ${espera} s` : null
    ].filter(Boolean).join('\n'),
    '┈┈┈ ✦ ┈┈┈'
  ].filter(Boolean).join('\n\n')
}

export const todoEnTexto = ({ comandos, categorias, p }) =>
  [
    `｢ 📜 ${negrita(chica('todos los comandos'))} ｣  ·  ${comandos}`,
    ...categorias.map((c) => `${c.emoji} ${negrita(c.titulo)} (${c.comandos.length})\n${c.comandos.map((x) => codigo(`${p}${x.names[0]}`)).join('  ')}`),
    `─ ✧ ─\n${cursiva(`${chica('detalle de uno:')} ${p}menu <comando>  ·  ${chica('búsqueda:')} ${p}buscar <palabra>`)}`
  ].join('\n\n')

export const resultadosBusqueda = ({ consulta, encontrados, p, maximo = 12 }) =>
  [
    `｢ 🔎 ${negrita(corto(consulta, 24))} ｣  ·  ${chica(plural(encontrados.length, 'resultado'))}`,
    encontrados.slice(0, maximo).map((c) => lineaComando(c, p)).join('\n'),
    encontrados.length > maximo ? cursiva(chica(`…y ${encontrados.length - maximo} más. Probá con una palabra más específica.`)) : null,
    '─ ✧ ─'
  ].filter(Boolean).join('\n\n')

export const partir = (texto, limite = 60000) => {
  const partes = []
  let actual = ''
  const agregar = (bloque, separador) => {
    if (actual && `${actual}${separador}${bloque}`.length > limite) {
      partes.push(actual)
      actual = bloque
    } else {
      actual = actual ? `${actual}${separador}${bloque}` : bloque
    }
  }
  const agregarLargo = (bloque) => {
    let restante = bloque
    while (restante.length > limite) {
      const salto = restante.lastIndexOf('\n', limite)
      const corte = salto > 0 ? salto : limite
      agregar(restante.slice(0, corte), '\n')
      restante = restante.slice(salto > 0 ? corte + 1 : corte)
    }
    if (restante) agregar(restante, '\n')
  }
  for (const bloque of texto.split('\n\n')) {
    if (bloque.length <= limite) {
      agregar(bloque, '\n\n')
      continue
    }
    for (const linea of bloque.split('\n')) agregarLargo(linea)
  }
  if (actual) partes.push(actual)
  return partes
}
