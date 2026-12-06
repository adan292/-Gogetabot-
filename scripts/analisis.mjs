// Zyrix Bot © Axelix09
// Análisis global de módulos: imports rotos y archivos nunca importados.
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

const autoCargados = [...relativos].filter((r) => esPluginAuto(r))
for (const auto of autoCargados) importados.add(auto)

const huerfanos = [...relativos]
  .filter((r) => !importados.has(r))
  .filter((r) => r !== 'eslint.config.js' && r !== 'scripts/analisis.mjs')
  .sort()

let fallo = false
if (rotos.length) {
  fallo = true
  console.error(`\n❌ Imports rotos (${rotos.length}):`)
  for (const roto of rotos) console.error(`   ${roto}`)
}
if (huerfanos.length) {
  fallo = true
  console.error(`\n⚠️  Archivos que nadie importa ni autocarga (${huerfanos.length}):`)
  for (const huerfano of huerfanos) console.error(`   ${huerfano}`)
}
if (!fallo) {
  console.log(`✅ ${relativos.size} archivos analizados: sin imports rotos ni módulos huérfanos.`)
}
process.exit(fallo ? 1 : 0)
