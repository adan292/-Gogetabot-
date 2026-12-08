// Zyrix Bot © Axelix09
// Análisis global de módulos: imports rotos, exports con nombre faltantes y archivos nunca importados.
// Uso: npm run analisis
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const IGNORADAS = new Set(['node_modules', '.git', 'sesiones', 'database', 'data', 'assets', 'subbots'])
const EXTENSIONES = new Set(['.js', '.mjs'])
const ENTRADA = path.join(RAIZ, 'index.js')

const esPluginAuto = (relativo) => relativo.startsWith('plugins/') && !path.basename(relativo).startsWith('_')
const esTest = (relativo) => relativo.startsWith('test/')

const recorrer = async (dir, archivos = []) => {
  for (const entrada of await fs.promises.readdir(dir, { withFileTypes: true })) {
    if (IGNORADAS.has(entrada.name)) continue
    const ruta = path.join(dir, entrada.name)
    if (entrada.isDirectory()) await recorrer(ruta, archivos)
    else if (EXTENSIONES.has(path.extname(entrada.name))) archivos.push(ruta)
  }
  return archivos
}

const IMPORT_RE = /(?:^|[^\w.$])(?:import|export)\s+(?:[\s\S]*?from\s*)?['"]([^'"]+)['"]|import\s*\(\s*['"]([^'"]+)['"]\s*\)|import\s*\(\s*`([^`]+)`\s*\)|require\s*\(\s*['"]([^'"]+)['"]\s*\)/g

const especificadores = (codigo) => {
  const lista = []
  for (const m of codigo.matchAll(IMPORT_RE)) lista.push({ spec: m[1] || m[2] || m[3] || m[4], dinamico: Boolean(m[3]) })
  return lista
}

const escapeRegex = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const patronDinamico = (desde, spec) => {
  const glob = spec.replace(/\$\{[^}]*\}/g, '*')
  const base = glob.startsWith('.') ? path.resolve(path.dirname(desde), glob) : path.resolve(RAIZ, glob)
  const regex = new RegExp('^' + escapeRegex(base).replace(/\\\*/g, '[^/\\\\]*') + '$')
  return { regex, tieneComodin: glob.includes('*') }
}

const resolverRelativo = (desde, spec) => {
  const base = path.resolve(path.dirname(desde), spec)
  for (const candidato of [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js'), path.join(base, 'index.mjs')]) {
    if (fs.existsSync(candidato) && fs.statSync(candidato).isFile()) return candidato
  }
  return null
}

// Imports (y re-exports) con nombre: si el destino no exporta ese nombre, el módulo no carga.
const NOMBRES_DESDE_RE = /(?:^|[^\w.$])(?:import|export)\s*\{([^}]*)\}\s*from\s*['"]([^'"]+)['"]/g
const EXPORT_DECL_RE = /(?:^|[^\w.$])export\s+(?:async\s+function|function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g
const EXPORT_LISTA_RE = /(?:^|[^\w.$])export\s*\{([^}]*)\}(?!\s*from)/g
const EXPORT_DESDE_RE = /(?:^|[^\w.$])export\s*\{([^}]*)\}\s*from\s*['"][^'"]+['"]/g
const EXPORT_ESTRELLA_RE = /(?:^|[^\w.$])export\s*\*\s*from\s*['"]/

// 'a, b as c' → ['a', 'b as c'] ya partido en [original, alias]
const partesDeLista = (lista) => lista
  .split(',')
  .map((parte) => parte.trim().split(/\s+as\s+/))
  .filter(([nombre]) => Boolean(nombre))

const exportadosDe = (() => {
  const cache = new Map()
  return (archivo) => {
    if (cache.has(archivo)) return cache.get(archivo)
    const codigo = fs.readFileSync(archivo, 'utf8')
    const nombres = new Set()
    for (const m of codigo.matchAll(EXPORT_DECL_RE)) nombres.add(m[1])
    for (const m of codigo.matchAll(EXPORT_LISTA_RE)) for (const [nombre, alias] of partesDeLista(m[1])) nombres.add(alias || nombre)
    for (const m of codigo.matchAll(EXPORT_DESDE_RE)) for (const [nombre, alias] of partesDeLista(m[1])) nombres.add(alias || nombre)
    // Un 'export *' puede reexportar cualquier cosa: no se puede afirmar que falte un nombre.
    const abierto = EXPORT_ESTRELLA_RE.test(codigo)
    const resultado = { nombres, abierto }
    cache.set(archivo, resultado)
    return resultado
  }
})()

const archivos = await recorrer(RAIZ)
const relativos = new Set(archivos.map((a) => path.relative(RAIZ, a).split(path.sep).join('/')))
const importados = new Set([path.relative(RAIZ, ENTRADA).split(path.sep).join('/'), ...archivos.filter((a) => esTest(path.relative(RAIZ, a))).map((a) => path.relative(RAIZ, a).split(path.sep).join('/'))])
const rotos = []

const absolutos = new Set(archivos)

for (const archivo of archivos) {
  const codigo = await fs.promises.readFile(archivo, 'utf8')
  const relativo = path.relative(RAIZ, archivo).split(path.sep).join('/')
  for (const { spec, dinamico } of especificadores(codigo)) {
    if (!spec.startsWith('.') && !spec.startsWith('/')) continue
    if (dinamico && spec.includes('${')) {
      const { regex, tieneComodin } = patronDinamico(archivo, spec)
      if (!tieneComodin) continue
      let coincidencias = 0
      for (const candidato of absolutos) {
        if (!regex.test(candidato)) continue
        coincidencias++
        importados.add(path.relative(RAIZ, candidato).split(path.sep).join('/'))
      }
      if (!coincidencias) rotos.push(`${relativo} → import('\`${spec}\`') (ningún archivo coincide con el patrón)`)
      continue
    }
    const destino = resolverRelativo(archivo, spec)
    if (!destino) {
      rotos.push(`${relativo} → '${spec}' (no existe)`)
      continue
    }
    const relDestino = path.relative(RAIZ, destino).split(path.sep).join('/')
    if (relDestino.endsWith('.js') || relDestino.endsWith('.mjs')) importados.add(relDestino)
  }
}

const sinExport = []
for (const archivo of archivos) {
  const codigo = await fs.promises.readFile(archivo, 'utf8')
  const relativo = path.relative(RAIZ, archivo).split(path.sep).join('/')
  for (const m of codigo.matchAll(NOMBRES_DESDE_RE)) {
    const spec = m[2]
    if (!spec.startsWith('.')) continue
    const destino = resolverRelativo(archivo, spec)
    if (!destino) continue // ya se reporta como import roto
    const { nombres, abierto } = exportadosDe(destino)
    if (abierto) continue
    const relDestino = path.relative(RAIZ, destino).split(path.sep).join('/')
    for (const [nombre] of partesDeLista(m[1])) {
      if (!nombres.has(nombre)) sinExport.push(`${relativo} → '${nombre}' no lo exporta ${relDestino}`)
    }
  }
}

const autoCargados = [...relativos].filter((r) => esPluginAuto(r))
for (const auto of autoCargados) importados.add(auto)

const huerfanos = [...relativos]
  .filter((r) => !importados.has(r))
  .filter((r) => r !== 'eslint.config.js' && r !== 'scripts/analisis.mjs')
  .sort()

const duenos = new Map()
const NOMBRES_RE = /nombres:\s*(?:\[([^\]]*)\]|'([^']+)')/g
const FABRICAS_RE = /\b(?:interruptor|modoGrupo|bloqueo)\(\s*'([^']+)'/g
const registrar = (nombre, relativo) => {
  if (!nombre) return
  if (!duenos.has(nombre)) duenos.set(nombre, [])
  duenos.get(nombre).push(relativo)
}
for (const auto of autoCargados) {
  const codigo = await fs.promises.readFile(path.join(RAIZ, auto), 'utf8')
  for (const m of codigo.matchAll(NOMBRES_RE)) {
    if (m[1]) {
      for (const n of m[1].split(',')) registrar(n.trim().replace(/^'(.*)'$/, '$1'), auto)
    } else {
      registrar(m[2], auto)
    }
  }
  for (const m of codigo.matchAll(FABRICAS_RE)) registrar(m[1], auto)
}
const duplicados = [...duenos]
  .filter(([, lista]) => lista.length > 1)
  .map(([nombre, lista]) => `'${nombre}' → ${lista.join(', ')}`)

let fallo = false
if (rotos.length) {
  fallo = true
  console.error(`\n❌ Imports rotos (${rotos.length}):`)
  for (const roto of rotos) console.error(`   ${roto}`)
}
if (sinExport.length) {
  fallo = true
  console.error(`\n❌ Exports con nombre faltantes (${sinExport.length}):`)
  for (const faltante of sinExport) console.error(`   ${faltante}`)
}
if (huerfanos.length) {
  fallo = true
  console.error(`\n⚠️  Archivos que nadie importa ni autocarga (${huerfanos.length}):`)
  for (const huerfano of huerfanos) console.error(`   ${huerfano}`)
}
if (duplicados.length) {
  fallo = true
  console.error(`\n❌ Nombres de comandos duplicados (${duplicados.length}):`)
  for (const d of duplicados) console.error(`   ${d}`)
}
if (!fallo) {
  console.log(`✅ ${relativos.size} archivos analizados: sin imports rotos, sin exports faltantes, sin huérfanos ni comandos duplicados.`)
}
process.exit(fallo ? 1 : 0)
