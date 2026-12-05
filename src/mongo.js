// Zyrix Bot © Axelix09
let MongoClient = null
try {
  ({ MongoClient } = await import('mongodb'))
} catch {}

const uri = (process.env.MONGODB_URI || process.env.ZYRIX_MONGODB_URI || '').trim()
const esValida = /^mongodb(\+srv)?:\/\//.test(uri) && typeof MongoClient === 'function'

let promesaDb = null
let cliente = null

export const mongoActivo = () => esValida

const nombreDb = () => {
  try {
    const ruta = new URL(uri).pathname.replace(/^\/+/, '')
    if (ruta) return ruta
  } catch {}
  return process.env.ZYRIX_MONGODB_DB || 'zyrix_bot'
}

const conectar = () => {
  if (!promesaDb) {
    const c = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })
    promesaDb = c
      .connect()
      .then(() => {
        cliente = c
        return c.db(nombreDb())
      })
      .catch((error) => {
        promesaDb = null
        c.close().catch(() => {})
        throw error
      })
  }
  return promesaDb
}

const esObjeto = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v)

const fusionar = (destino, fuente) => {
  for (const clave of Object.keys(destino)) {
    if (!(clave in fuente)) delete destino[clave]
  }
  for (const [clave, valor] of Object.entries(fuente)) {
    if (esObjeto(destino[clave]) && esObjeto(valor)) fusionar(destino[clave], valor)
    else destino[clave] = valor
  }
}

export const mongoHidratar = async (nombre, datos) => {
  const db = await conectar()
  const doc = await db.collection('stores').findOne({ _id: nombre })
  if (doc && esObjeto(doc.datos)) fusionar(datos, doc.datos)
  return Boolean(doc)
}

export const mongoGuardar = async (nombre, datos) => {
  const db = await conectar()
  await db.collection('stores').updateOne(
    { _id: nombre },
    { $set: { datos, actualizado: new Date() } },
    { upsert: true }
  )
}

export const mongoCerrar = async () => {
  if (!cliente) return
  const c = cliente
  cliente = null
  promesaDb = null
  await c.close().catch(() => {})
}
