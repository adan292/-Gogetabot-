// Zyrix Bot © Axelix09
const BASE = process.env.LUX_API || 'https://luxinfinity.vercel.app'

export async function lux(ruta, params = {}) {
  const url = new URL(ruta, BASE)
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== '') url.searchParams.set(clave, String(valor))
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) }).catch((e) => {
    throw new Error(`LuxInfinity no respondió: ${e.message}`)
  })
  const json = await res.json().catch(() => null)
  if (!json?.status) throw new Error(json?.message || `LuxInfinity respondió ${res.status}`)
  return json.data
}

export async function luxBin(ruta, params = {}, ms = 60000) {
  const url = new URL(ruta, BASE)
  for (const [clave, valor] of Object.entries(params)) {
    if (valor !== undefined && valor !== null && valor !== '') url.searchParams.set(clave, String(valor))
  }
  const res = await fetch(url, { signal: AbortSignal.timeout(ms) }).catch((e) => {
    throw new Error(`LuxInfinity no respondió: ${e.message}`)
  })
  const tipo = (res.headers.get('content-type') || '').toLowerCase()
  if (!tipo.startsWith('image/')) {
    const json = await res.json().catch(() => null)
    throw new Error(json?.message || `LuxInfinity respondió ${res.status}`)
  }
  return Buffer.from(await res.arrayBuffer())
}
